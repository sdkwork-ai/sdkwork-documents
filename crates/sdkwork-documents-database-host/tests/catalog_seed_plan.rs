use std::path::PathBuf;

use sdkwork_database_spi::{
    DefaultDatabaseModule, LocaleTag, OemSeedScope, SeedProfile, SeedProvider,
};

/// The gateway applies the documents seed plan on startup. Guard the contract
/// that makes that useful: boot seeding is enabled and the standard profile
/// resolves every catalog seed file, not only the empty bootstrap.
#[tokio::test]
async fn documents_manifest_boot_seeds_the_developer_catalog() {
    let app_root = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../..");
    let module =
        DefaultDatabaseModule::from_app_root(&app_root).expect("load documents database module");

    assert!(
        module.manifest().lifecycle.seed_on_boot,
        "documents must seed on boot so gateway startup initializes the catalog"
    );

    let birdcoder_scope = OemSeedScope {
        key: "birdcoder".to_owned(),
        domain: "birdcoder.com".to_owned(),
        tenant_id: "100001".to_owned(),
        organization_id: "0".to_owned(),
        modules: Vec::new(),
        features: Vec::new(),
    };
    let plan = module
        .resolve_seed_plan_for_oem(
            &LocaleTag("zh-CN".to_owned()),
            &SeedProfile("standard".to_owned()),
            Some(&birdcoder_scope),
        )
        .await
        .expect("resolve documents standard seed plan");

    assert!(
        plan.common_scripts.len() >= 15,
        "expected bootstrap plus catalog seeds, found {}",
        plan.common_scripts.len()
    );
    let names: Vec<String> = plan
        .common_scripts
        .iter()
        .filter_map(|path| path.file_name().and_then(|name| name.to_str()))
        .map(str::to_owned)
        .collect();
    for expected in [
        "100_catalog_taxonomy.sql",
        "101_catalog_modules.sql",
        "110_api_surfaces_01.sql",
        "120_sdk_families_01.sql",
        "121_sdk_releases_01.sql",
        "200_platform_policies.sql",
        "210_industry_standards.sql",
    ] {
        assert!(
            names.iter().any(|name| name == expected),
            "missing catalog seed {expected} in {names:?}"
        );
    }
    let oem_names: Vec<String> = plan
        .oem_scripts
        .iter()
        .filter_map(|path| path.file_name().and_then(|name| name.to_str()))
        .map(str::to_owned)
        .collect();
    assert!(
        oem_names.iter().any(|name| name == "220_application_documents.sql"),
        "missing BirdCoder OEM application documents in {oem_names:?}"
    );

    let aidaxuesheng_scope = OemSeedScope {
        key: "aidaxuesheng".to_owned(),
        domain: "aidaxuesheng.com".to_owned(),
        ..birdcoder_scope
    };
    let aidaxuesheng_plan = module
        .resolve_seed_plan_for_oem(
            &LocaleTag("zh-CN".to_owned()),
            &SeedProfile("standard".to_owned()),
            Some(&aidaxuesheng_scope),
        )
        .await
        .expect("resolve aidaxuesheng seed plan");
    assert!(
        aidaxuesheng_plan.oem_scripts.is_empty(),
        "aidaxuesheng must not receive BirdCoder application documents"
    );
}

/// A fresh install must expose the bootstrap policies and industry references.
/// Guard both locales so the document center is useful before an operator edits
/// anything, regardless of the locale negotiated by the console.
#[test]
fn platform_document_seeds_cover_policies_and_industry_standards() {
    let app_root = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../..");
    let common = app_root.join("database/seeds/common");
    let policies = std::fs::read_to_string(common.join("200_platform_policies.sql"))
        .expect("read platform policy seed");
    let standards = std::fs::read_to_string(common.join("210_industry_standards.sql"))
        .expect("read industry standard seed");

    for slug in ["privacy-policy", "terms-of-service", "cookie-policy"] {
        assert!(policies.contains(slug), "missing policy seed {slug}");
    }
    for slug in ["gdpr-compliance", "pipl-compliance", "iso-27001", "soc2"] {
        assert!(
            standards.contains(slug),
            "missing industry standard seed {slug}"
        );
    }

    for locale in ["zh-CN", "en-US"] {
        assert!(
            policies.contains(locale),
            "platform policies must seed locale {locale}"
        );
        assert!(
            standards.contains(locale),
            "industry standards must seed locale {locale}"
        );
    }

    assert!(
        policies.contains("published"),
        "seeded policies must be published so they appear at first boot"
    );
    assert!(standards.contains("published"));
}

/// An installed application's About links point at `/docs/{slug}`. Seed the
/// application pages in both active locales so those URLs resolve on first boot
/// without an operator publishing anything.
#[test]
fn application_document_seeds_cover_birdcoder_pages() {
    let app_root = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../..");
    for locale in ["zh-CN", "en-US"] {
        let documents = std::fs::read_to_string(
            app_root.join(format!(
                "database/seeds/oems/birdcoder/locales/{locale}/220_application_documents.sql"
            )),
        )
        .unwrap_or_else(|error| panic!("read {locale} application document seed: {error}"));

        assert!(documents.contains("sdkwork-birdcoder2"));
        for slug in ["privacy", "terms", "support"] {
            assert!(
                documents.contains(&format!("'{slug}'")),
                "missing application document slug {slug} in {locale}"
            );
        }
        assert!(
            documents.contains(&format!("'{locale}'")),
            "application documents must seed locale {locale}"
        );
        assert!(
            documents.contains("'published'"),
            "application documents must be published so the docs pages resolve after install in {locale}"
        );
    }
}

/// Catalog initialization must populate the localized label columns, not only
/// the canonical English text, so a locale-aware API has data on first boot.
#[test]
fn catalog_seed_files_carry_chinese_locale_overrides() {
    let app_root = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../..");
    let common = app_root.join("database/seeds/common");
    let taxonomy = std::fs::read_to_string(common.join("100_catalog_taxonomy.sql"))
        .expect("read taxonomy seed");
    let modules =
        std::fs::read_to_string(common.join("101_catalog_modules.sql")).expect("read module seed");
    let surfaces =
        std::fs::read_to_string(common.join("110_api_surfaces_01.sql")).expect("read surface seed");
    let sdks =
        std::fs::read_to_string(common.join("120_sdk_families_01.sql")).expect("read sdk seed");

    assert!(taxonomy.contains("name_i18n"));
    assert!(taxonomy.contains("description_i18n"));
    assert!(taxonomy.contains("\"zh-CN\""));
    assert!(modules.contains("name_i18n"));
    assert!(modules.contains("description_i18n"));
    assert!(surfaces.contains("surface_name_i18n"));
    assert!(surfaces.contains("title_i18n"));
    assert!(surfaces.contains("\"zh-CN\""));
    assert!(sdks.contains("sdk_name_i18n"));
    assert!(sdks.contains("description_i18n"));
    assert!(sdks.contains("\"zh-CN\""));
}
