/// FreshDrinkTimer — Container & environment profiles
///
/// Lookup tables for physical parameters of containers and cooling environments.
use crate::thermo::{ContainerType, CoolingMode, Material};

// ── Container profile ───────────────────────────────────────────────

#[derive(Debug, Clone)]
pub struct ContainerProfile {
    pub mass_container_kg: f64,
    pub cp_container: f64, // J/(kg·K)
    pub area_m2: f64,
}

/// Specific heat by material  J/(kg·K)
fn cp_for_material(material: &Material) -> f64 {
    match material {
        Material::Aluminum => 900.0,
        Material::Glass => 840.0,
        Material::Plastic => 1200.0,
    }
}

/// Known profiles: (container_type, volume_liters, default_material)
/// Masses and areas from the spec tables.
struct ProfileEntry {
    container_type: ContainerType,
    volume_liters: f64,
    #[allow(dead_code)]
    default_material: Material,
    mass_kg: f64,
    area_m2: f64,
}

/// Masses for different materials (bottle only; cans are always aluminum).
/// For bottles the spec gives glass masses; we scale roughly for other materials.
struct BottleMassOverride {
    volume_liters: f64,
    glass_kg: f64,
    alu_kg: f64,
    plastic_kg: f64,
}

const BOTTLE_MASSES: &[BottleMassOverride] = &[
    BottleMassOverride { volume_liters: 0.25, glass_kg: 0.150, alu_kg: 0.040, plastic_kg: 0.020 },
    BottleMassOverride { volume_liters: 0.33, glass_kg: 0.180, alu_kg: 0.045, plastic_kg: 0.025 },
    BottleMassOverride { volume_liters: 0.75, glass_kg: 0.500, alu_kg: 0.100, plastic_kg: 0.040 },
    BottleMassOverride { volume_liters: 1.00, glass_kg: 0.650, alu_kg: 0.120, plastic_kg: 0.045 },
    BottleMassOverride { volume_liters: 1.25, glass_kg: 0.800, alu_kg: 0.140, plastic_kg: 0.048 },
    BottleMassOverride { volume_liters: 1.50, glass_kg: 0.050, alu_kg: 0.060, plastic_kg: 0.050 },
];

const PROFILES: &[ProfileEntry] = &[
    // Cans (aluminum)
    ProfileEntry { container_type: ContainerType::Can, volume_liters: 0.33, default_material: Material::Aluminum, mass_kg: 0.014, area_m2: 0.031 },
    ProfileEntry { container_type: ContainerType::Can, volume_liters: 0.50, default_material: Material::Aluminum, mass_kg: 0.018, area_m2: 0.042 },
    // Bottles
    ProfileEntry { container_type: ContainerType::Bottle, volume_liters: 0.25, default_material: Material::Glass, mass_kg: 0.150, area_m2: 0.040 },
    ProfileEntry { container_type: ContainerType::Bottle, volume_liters: 0.33, default_material: Material::Glass, mass_kg: 0.180, area_m2: 0.045 },
    ProfileEntry { container_type: ContainerType::Bottle, volume_liters: 0.75, default_material: Material::Glass, mass_kg: 0.500, area_m2: 0.080 },
    ProfileEntry { container_type: ContainerType::Bottle, volume_liters: 1.00, default_material: Material::Glass, mass_kg: 0.650, area_m2: 0.095 },
    ProfileEntry { container_type: ContainerType::Bottle, volume_liters: 1.25, default_material: Material::Glass, mass_kg: 0.800, area_m2: 0.110 },
    ProfileEntry { container_type: ContainerType::Bottle, volume_liters: 1.50, default_material: Material::Plastic, mass_kg: 0.050, area_m2: 0.125 },
];

/// Find the closest profile entry for the given container + volume.
fn find_profile(container_type: &ContainerType, volume_liters: f64) -> &'static ProfileEntry {
    let mut best: Option<&ProfileEntry> = None;
    let mut best_dist = f64::MAX;

    for p in PROFILES {
        if std::mem::discriminant(&p.container_type) == std::mem::discriminant(container_type) {
            let dist = (p.volume_liters - volume_liters).abs();
            if dist < best_dist {
                best_dist = dist;
                best = Some(p);
            }
        }
    }

    best.unwrap_or(&PROFILES[0])
}

/// Get mass for a bottle given material override.
fn bottle_mass(volume_liters: f64, material: &Material) -> Option<f64> {
    let mut best: Option<&BottleMassOverride> = None;
    let mut best_dist = f64::MAX;

    for bm in BOTTLE_MASSES {
        let dist = (bm.volume_liters - volume_liters).abs();
        if dist < best_dist {
            best_dist = dist;
            best = Some(bm);
        }
    }

    best.map(|bm| match material {
        Material::Glass => bm.glass_kg,
        Material::Aluminum => bm.alu_kg,
        Material::Plastic => bm.plastic_kg,
    })
}

/// Get the container profile (mass, cp, area) for a given container + volume + material.
pub fn get_container_profile(
    container_type: &ContainerType,
    volume_liters: f64,
    material: &Material,
) -> ContainerProfile {
    let entry = find_profile(container_type, volume_liters);

    // Mass: for bottles, allow material override
    let mass = match container_type {
        ContainerType::Bottle => {
            bottle_mass(volume_liters, material).unwrap_or(entry.mass_kg)
        }
        ContainerType::Can => entry.mass_kg,
    };

    ContainerProfile {
        mass_container_kg: mass,
        cp_container: cp_for_material(material),
        area_m2: entry.area_m2,
    }
}

// ── Environment ─────────────────────────────────────────────────────

#[derive(Debug, Clone)]
pub struct Environment {
    pub t_env_c: f64,
    pub h: f64, // W/(m²·K)
}

pub fn get_environment(mode: &CoolingMode) -> Environment {
    match mode {
        CoolingMode::Fridge => Environment { t_env_c: 4.0, h: 12.0 },
        CoolingMode::Freezer => Environment { t_env_c: -12.0, h: 18.0 },
        CoolingMode::DeepFreezer => Environment { t_env_c: -18.0, h: 18.0 },
        CoolingMode::IceBath => Environment { t_env_c: 0.0, h: 200.0 },
    }
}

// ── Tests ───────────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_all_profiles_valid() {
        for p in PROFILES {
            assert!(p.mass_kg > 0.0, "mass must be > 0 for {:.2}L", p.volume_liters);
            assert!(p.area_m2 > 0.0, "area must be > 0 for {:.2}L", p.volume_liters);
            assert!(p.volume_liters > 0.0, "volume must be > 0");
        }
    }

    #[test]
    fn test_all_environments_valid() {
        for mode in &[CoolingMode::Fridge, CoolingMode::Freezer, CoolingMode::DeepFreezer, CoolingMode::IceBath] {
            let env = get_environment(mode);
            assert!(env.h > 0.0, "h must be > 0 for {:?}", mode);
        }
    }

    #[test]
    fn test_cp_materials() {
        assert!(cp_for_material(&Material::Aluminum) > 0.0);
        assert!(cp_for_material(&Material::Glass) > 0.0);
        assert!(cp_for_material(&Material::Plastic) > 0.0);
    }

    #[test]
    fn test_get_container_profile_can() {
        let p = get_container_profile(&ContainerType::Can, 0.33, &Material::Aluminum);
        assert!((p.mass_container_kg - 0.014).abs() < 0.001);
        assert!((p.area_m2 - 0.031).abs() < 0.001);
    }

    #[test]
    fn test_get_container_profile_bottle_glass() {
        let p = get_container_profile(&ContainerType::Bottle, 0.75, &Material::Glass);
        assert!((p.mass_container_kg - 0.500).abs() < 0.01);
        assert!((p.area_m2 - 0.080).abs() < 0.001);
    }

    #[test]
    fn test_get_container_profile_bottle_plastic() {
        let p = get_container_profile(&ContainerType::Bottle, 1.50, &Material::Plastic);
        assert!((p.mass_container_kg - 0.050).abs() < 0.01);
    }

    #[test]
    fn test_closest_profile_match() {
        // 0.4L can should match closest (0.33 or 0.5)
        let p = get_container_profile(&ContainerType::Can, 0.40, &Material::Aluminum);
        assert!(p.area_m2 > 0.0);
    }
}
