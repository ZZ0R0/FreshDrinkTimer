/// FreshDrinkTimer — Thermodynamic model (Newton's law of cooling)
///
/// Computes how long it takes for a beverage to reach a target temperature
/// using the lumped-capacitance model.
use serde::{Deserialize, Serialize};

use crate::profiles;

// ── Domain types ────────────────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum CoolingMode {
    Fridge,
    Freezer,
    DeepFreezer,
    IceBath,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum ContainerType {
    Can,
    Bottle,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum Material {
    Aluminum,
    Glass,
    Plastic,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CoolingRequest {
    pub mode: CoolingMode,
    pub container_type: ContainerType,
    pub volume_liters: f64,
    pub material: Material,
    pub t_start_c: f64,
    pub t_target_c: f64,
    pub k_user: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CoolingResult {
    pub seconds_to_target: f64,
    pub warnings: Vec<Warning>,
    pub debug_info: Option<DebugInfo>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Warning {
    pub level: WarningLevel,
    pub message: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum WarningLevel {
    Info,
    Caution,
    Danger,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DebugInfo {
    pub tau_seconds: f64,
    pub c_total: f64,
    pub h_a: f64,
    pub t_freeze_safe_seconds: Option<f64>,
}

// ── Physical constants ──────────────────────────────────────────────

/// Beer / soda density (kg/L)
const RHO_LIQUID: f64 = 1.01;
/// Specific heat of beer / soda  J/(kg·K)
const CP_LIQUID: f64 = 4000.0;
/// Approximate freeze temperature of standard beer (°C)
const T_FREEZE: f64 = -2.0;
/// Safety margin above freeze
const T_FREEZE_SAFE: f64 = T_FREEZE + 0.5; // = -1.5 °C

/// Maximum cooling time we'll ever report (48 h)
const MAX_SECONDS: f64 = 48.0 * 3600.0;

/// k_user bounds
const K_USER_MIN: f64 = 0.5;
const K_USER_MAX: f64 = 2.0;

// ── Public API ──────────────────────────────────────────────────────

#[derive(Debug)]
pub enum CoolingError {
    /// Target is at or below ambient — never reachable asymptotically
    TargetBelowAmbient,
    /// Target above or equal to start — already cold enough
    AlreadyCold,
    /// Some input is invalid
    InvalidInput(String),
}

impl std::fmt::Display for CoolingError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            CoolingError::TargetBelowAmbient => {
                write!(f, "La température cible est en dessous de la température ambiante du mode choisi. Impossible à atteindre.")
            }
            CoolingError::AlreadyCold => {
                write!(f, "La boisson est déjà à la température souhaitée ou plus froide.")
            }
            CoolingError::InvalidInput(msg) => write!(f, "Entrée invalide : {msg}"),
        }
    }
}

/// Compute cooling time for the given request.
pub fn compute_cooling_time(req: &CoolingRequest) -> Result<CoolingResult, CoolingError> {
    // ── Validate inputs ─────────────────────────────────────────
    if req.volume_liters <= 0.0 {
        return Err(CoolingError::InvalidInput("Le volume doit être > 0".into()));
    }

    let k_user = req.k_user.clamp(K_USER_MIN, K_USER_MAX);

    // Look up environment
    let env = profiles::get_environment(&req.mode);
    let t_env = env.t_env_c;
    let h_base = env.h;

    let t_start = req.t_start_c;
    let t_target = req.t_target_c;

    // Validation: target vs ambient
    if t_target <= t_env + 0.2 {
        return Err(CoolingError::TargetBelowAmbient);
    }
    // Validation: already cold
    if t_target >= t_start - 0.2 {
        return Err(CoolingError::AlreadyCold);
    }

    // ── Compute thermal parameters ──────────────────────────────
    let profile = profiles::get_container_profile(&req.container_type, req.volume_liters, &req.material);

    let m_liquid = req.volume_liters * RHO_LIQUID;
    let c_total = m_liquid * CP_LIQUID + profile.mass_container_kg * profile.cp_container;
    let h_eff = h_base * k_user;
    let h_a = h_eff * profile.area_m2;

    if h_a <= 0.0 {
        return Err(CoolingError::InvalidInput("Surface ou coefficient nul".into()));
    }

    let tau = c_total / h_a;

    // ── Compute time ────────────────────────────────────────────
    let ratio = (t_target - t_env) / (t_start - t_env);
    // ratio must be in (0, 1) for valid cooling
    if ratio <= 0.0 || ratio >= 1.0 {
        return Err(CoolingError::TargetBelowAmbient);
    }

    let seconds = (-tau * ratio.ln()).min(MAX_SECONDS);

    // ── Warnings ────────────────────────────────────────────────
    let mut warnings = Vec::new();

    // Glass + freezer/deep-freezer danger
    if req.material == Material::Glass
        && matches!(req.mode, CoolingMode::Freezer | CoolingMode::DeepFreezer)
    {
        warnings.push(Warning {
            level: WarningLevel::Danger,
            message: "⚠️ Risque de casse/explosion : bouteille en verre au congélateur !".into(),
        });
    }

    // Freeze risk
    let t_freeze_safe_seconds = if t_env < T_FREEZE_SAFE && t_start > T_FREEZE_SAFE {
        let ratio_freeze = (T_FREEZE_SAFE - t_env) / (t_start - t_env);
        if ratio_freeze > 0.0 && ratio_freeze < 1.0 {
            let t_freeze_s = -tau * ratio_freeze.ln();
            warnings.push(Warning {
                level: WarningLevel::Caution,
                message: format!(
                    "🧊 Ne pas dépasser ≈ {} min pour éviter le gel",
                    (t_freeze_s / 60.0).ceil() as u32
                ),
            });
            Some(t_freeze_s)
        } else {
            None
        }
    } else {
        None
    };

    Ok(CoolingResult {
        seconds_to_target: seconds,
        warnings,
        debug_info: Some(DebugInfo {
            tau_seconds: tau,
            c_total,
            h_a,
            t_freeze_safe_seconds,
        }),
    })
}

// ── Tests ───────────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;

    fn make_request(mode: CoolingMode, volume: f64, material: Material, t_start: f64, t_target: f64) -> CoolingRequest {
        CoolingRequest {
            mode,
            container_type: ContainerType::Can,
            volume_liters: volume,
            material,
            t_start_c: t_start,
            t_target_c: t_target,
            k_user: 1.0,
        }
    }

    #[test]
    fn test_basic_cooling_can_fridge() {
        // Canette 33cl, frigo, 22°C → 5°C
        let req = make_request(CoolingMode::Fridge, 0.33, Material::Aluminum, 22.0, 5.0);
        let res = compute_cooling_time(&req).unwrap();
        // Fridge cooling a can: typically 1-4 hours
        let minutes = res.seconds_to_target / 60.0;
        assert!(minutes > 30.0, "Too fast: {minutes:.1} min");
        assert!(minutes < 300.0, "Too slow: {minutes:.1} min");
    }

    #[test]
    fn test_monotonicity_h_higher_h_faster() {
        // Ice bath (h=200) should be much faster than fridge (h=12)
        let req_fridge = make_request(CoolingMode::Fridge, 0.33, Material::Aluminum, 22.0, 5.0);
        let req_ice = make_request(CoolingMode::IceBath, 0.33, Material::Aluminum, 5.0, 1.0);
        // Compare tau: ice bath tau should be smaller
        let res_fridge = compute_cooling_time(&req_fridge).unwrap();
        let res_ice = compute_cooling_time(&req_ice).unwrap();
        let tau_fridge = res_fridge.debug_info.as_ref().unwrap().tau_seconds;
        let tau_ice = res_ice.debug_info.as_ref().unwrap().tau_seconds;
        assert!(tau_ice < tau_fridge, "Ice bath tau ({tau_ice:.0}) should be < fridge tau ({tau_fridge:.0})");
    }

    #[test]
    fn test_monotonicity_k_user() {
        let mut req = make_request(CoolingMode::Fridge, 0.33, Material::Aluminum, 22.0, 5.0);
        req.k_user = 0.7;
        let slow = compute_cooling_time(&req).unwrap().seconds_to_target;
        req.k_user = 1.4;
        let fast = compute_cooling_time(&req).unwrap().seconds_to_target;
        assert!(fast < slow, "k_user=1.4 ({fast:.0}s) should be faster than k_user=0.7 ({slow:.0}s)");
    }

    #[test]
    fn test_already_cold() {
        let req = make_request(CoolingMode::Fridge, 0.33, Material::Aluminum, 5.0, 5.0);
        assert!(matches!(compute_cooling_time(&req), Err(CoolingError::AlreadyCold)));
    }

    #[test]
    fn test_target_below_ambient() {
        // Fridge T_env=4°C, target=3°C → impossible (3 < 4+0.2)
        let req = make_request(CoolingMode::Fridge, 0.33, Material::Aluminum, 22.0, 3.0);
        assert!(matches!(compute_cooling_time(&req), Err(CoolingError::TargetBelowAmbient)));
    }

    #[test]
    fn test_impossible_target_below_env() {
        let req = make_request(CoolingMode::Fridge, 0.33, Material::Aluminum, 22.0, 2.0);
        assert!(matches!(compute_cooling_time(&req), Err(CoolingError::TargetBelowAmbient)));
    }

    #[test]
    fn test_ice_bath_faster_than_fridge() {
        let req_fridge = make_request(CoolingMode::Fridge, 0.33, Material::Aluminum, 22.0, 5.0);
        // Ice bath: T_env=0, target=5 is fine (5 > 0+0.2)
        let req_ice = CoolingRequest {
            mode: CoolingMode::IceBath,
            container_type: ContainerType::Can,
            volume_liters: 0.33,
            material: Material::Aluminum,
            t_start_c: 22.0,
            t_target_c: 5.0,
            k_user: 1.0,
        };
        let t_fridge = compute_cooling_time(&req_fridge).unwrap().seconds_to_target;
        let t_ice = compute_cooling_time(&req_ice).unwrap().seconds_to_target;
        assert!(t_ice < t_fridge, "Ice bath ({t_ice:.0}s) should be faster than fridge ({t_fridge:.0}s)");
    }

    #[test]
    fn test_large_volume_slower() {
        let req_small = make_request(CoolingMode::Fridge, 0.33, Material::Aluminum, 22.0, 5.0);
        let req_large = CoolingRequest {
            mode: CoolingMode::Fridge,
            container_type: ContainerType::Bottle,
            volume_liters: 1.5,
            material: Material::Plastic,
            t_start_c: 22.0,
            t_target_c: 5.0,
            k_user: 1.0,
        };
        let t_small = compute_cooling_time(&req_small).unwrap().seconds_to_target;
        let t_large = compute_cooling_time(&req_large).unwrap().seconds_to_target;
        assert!(t_large > t_small, "1.5L ({t_large:.0}s) should be slower than 33cl ({t_small:.0}s)");
    }

    #[test]
    fn test_glass_freezer_warning() {
        let req = make_request(CoolingMode::Freezer, 0.33, Material::Glass, 22.0, 5.0);
        let res = compute_cooling_time(&req).unwrap();
        assert!(
            res.warnings.iter().any(|w| w.level == WarningLevel::Danger),
            "Should have a danger warning for glass in freezer"
        );
    }

    #[test]
    fn test_freeze_time_warning() {
        // Deep freezer (-18°C) should produce a freeze warning
        let req = CoolingRequest {
            mode: CoolingMode::DeepFreezer,
            container_type: ContainerType::Can,
            volume_liters: 0.33,
            material: Material::Aluminum,
            t_start_c: 22.0,
            t_target_c: -1.0,
            k_user: 1.0,
        };
        let res = compute_cooling_time(&req).unwrap();
        assert!(
            res.warnings.iter().any(|w| w.level == WarningLevel::Caution),
            "Should warn about freeze limit"
        );
    }

    #[test]
    fn test_invalid_volume() {
        let req = make_request(CoolingMode::Fridge, 0.0, Material::Aluminum, 22.0, 5.0);
        assert!(matches!(compute_cooling_time(&req), Err(CoolingError::InvalidInput(_))));
    }

    #[test]
    fn test_k_user_clamped() {
        // k_user = 0 should be clamped to 0.5, not cause division by zero
        let mut req = make_request(CoolingMode::Fridge, 0.33, Material::Aluminum, 22.0, 5.0);
        req.k_user = 0.0;
        let res = compute_cooling_time(&req);
        assert!(res.is_ok(), "k_user=0 should be clamped and succeed");
    }

    #[test]
    fn test_deep_freezer_colder_target_ok() {
        // Deep freezer: T_env=-18, target=-1 is valid (-1 > -18+0.2)
        let req = CoolingRequest {
            mode: CoolingMode::DeepFreezer,
            container_type: ContainerType::Can,
            volume_liters: 0.33,
            material: Material::Aluminum,
            t_start_c: 22.0,
            t_target_c: -1.0,
            k_user: 1.0,
        };
        let res = compute_cooling_time(&req);
        assert!(res.is_ok());
    }
}
