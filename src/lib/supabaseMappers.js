import { defaultNavigationContentJson } from "./dynamicContent";
import { parseCategoryFormFields, parseCategoryInstructions, resolveCategoryImageUrl } from "./topupCatalog";
export const defaultSiteSettings = {
    whatsapp_number: "+8809638089695",
    delivery_time_minutes: "5",
    site_name: "DiamondBD",
    site_tagline: "Free Fire Top Up Bangladesh",
    contact_email: "admin@diamondbd.com",
    seo_description: "Bangladesh fastest Free Fire diamond top-up service",
    og_image_url: "",
    navigation_content_json: defaultNavigationContentJson,
};
function deriveEta(diamonds, etaText) {
    if (etaText?.trim()) {
        return etaText;
    }
    if (diamonds <= 112) {
        return "1-3 min";
    }
    if (diamonds <= 530) {
        return "3-5 min";
    }
    if (diamonds <= 2200) {
        return "5-7 min";
    }
    return "8-10 min";
}
function mapPackageCategory(category) {
    if (category === "starter") {
        return "Starter";
    }
    if (category === "premium") {
        return "Premium";
    }
    return "Popular";
}
function isStringRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
export function mapSectionRowToOption(row) {
    return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        description: row.description || undefined,
        isActive: row.is_active,
        sortOrder: row.sort_order,
    };
}
export function mapCategoryRowToOption(row) {
    return {
        id: row.id,
        sectionId: row.section_id,
        slug: row.slug,
        name: row.name,
        badge: row.badge || undefined,
        description: row.description || undefined,
        imageUrl: resolveCategoryImageUrl(row.image_url),
        heroTitle: row.hero_title || `Top up ${row.name}`,
        heroSubtitle: row.hero_subtitle || row.description || `Choose a package and complete your checkout for ${row.name}.`,
        sectionKey: row.section_key,
        iconKey: row.icon_key,
        themeTone: row.theme_tone,
        instructions: parseCategoryInstructions(row.instructions_json),
        formFields: parseCategoryFormFields(row.form_fields_json),
        isActive: row.is_active,
        sortOrder: row.sort_order,
    };
}
export function mapPackageRowToOption(row) {
    return {
        id: row.id,
        packageId: row.id,
        name: row.name,
        diamonds: row.diamonds,
        price: Number(row.price_bdt),
        oldPrice: Number(row.old_price_bdt ?? row.price_bdt),
        bonus: row.bonus_diamonds > 0 ? `+${row.bonus_diamonds} Bonus` : undefined,
        popular: row.is_popular,
        eta: deriveEta(row.diamonds, row.eta_text),
        category: mapPackageCategory(row.category),
        topupCategoryId: row.category_id || "fallback-category-free-fire",
        badge: row.badge || undefined,
        description: row.description || undefined,
        isActive: row.is_active,
    };
}
const fallbackSections = [
    {
        id: "fallback-section-free-fire-service",
        slug: "free-fire-service",
        title: "Free Fire Service",
        isActive: true,
        sortOrder: 1,
    },
    {
        id: "fallback-section-all-game-purchase",
        slug: "all-game-purchase",
        title: "All Game Purchase",
        isActive: true,
        sortOrder: 2,
    },
    {
        id: "fallback-section-app-premium",
        slug: "app-premium",
        title: "App Premium",
        isActive: true,
        sortOrder: 3,
    },
];
const fallbackCategories = [
    {
        id: "fallback-category-free-fire",
        sectionId: "fallback-section-free-fire-service",
        slug: "free-fire",
        name: "Free Fire",
        badge: "FF",
        description: "Instant Free Fire top-up and membership offers.",
        heroTitle: "Complete your Free Fire top up in 3 clear steps",
        heroSubtitle: "Select the package, enter player details, then confirm payment from one guided checkout.",
        sectionKey: "free-fire-service",
        iconKey: "flame",
        themeTone: "rose",
        instructions: [
            "Choose the correct Free Fire package before moving to the next step.",
            "Double-check your UID and server information.",
            "Submit the same payment number and transaction ID used for the order.",
        ],
        formFields: [
            {
                key: "player_uid",
                label: "Free Fire UID",
                type: "text",
                placeholder: "Enter your Free Fire UID",
                required: true,
                step: 2,
            },
            {
                key: "player_server",
                label: "Server",
                type: "select",
                required: true,
                step: 2,
                options: [
                    { value: "BD", label: "Bangladesh" },
                    { value: "IND", label: "India" },
                    { value: "SG", label: "Singapore" },
                    { value: "OTHER", label: "Other" },
                ],
            },
            {
                key: "player_name",
                label: "Player Name",
                type: "text",
                placeholder: "Optional in-game name",
                required: false,
                step: 2,
            },
        ],
        isActive: true,
        sortOrder: 1,
    },
    {
        id: "fallback-category-pubg-mobile",
        sectionId: "fallback-section-all-game-purchase",
        slug: "pubg-mobile",
        name: "PUBG Mobile",
        badge: "UC",
        description: "PUBG Mobile UC and royale pass offers.",
        heroTitle: "Buy PUBG Mobile UC through the same guided 3-step flow",
        heroSubtitle: "Every package and field is loaded from a category-aware catalog structure.",
        sectionKey: "all-game-purchase",
        iconKey: "gamepad",
        themeTone: "sky",
        instructions: [
            "Pick the correct UC package for your account.",
            "Use the PUBG character ID that should receive the purchase.",
            "Review payment details before confirming the order.",
        ],
        formFields: [
            {
                key: "player_uid",
                label: "PUBG Player ID",
                type: "text",
                placeholder: "Enter your PUBG player ID",
                required: true,
                step: 2,
            },
            {
                key: "player_name",
                label: "Character Name",
                type: "text",
                placeholder: "Optional character name",
                required: false,
                step: 2,
            },
        ],
        isActive: true,
        sortOrder: 2,
    },
    {
        id: "fallback-category-e-football",
        sectionId: "fallback-section-all-game-purchase",
        slug: "e-football",
        name: "E-Football",
        badge: "PES",
        description: "Coins, passes, and football account upgrades.",
        heroTitle: "Use a reusable dynamic checkout page for E-Football",
        heroSubtitle: "New categories can be added from admin and immediately become usable without manual page duplication.",
        sectionKey: "all-game-purchase",
        iconKey: "badge",
        themeTone: "emerald",
        instructions: [
            "Choose the exact offer you want to purchase.",
            "Provide the account ID or profile information needed for delivery.",
            "Confirm payment details before placing the order.",
        ],
        formFields: [
            {
                key: "player_uid",
                label: "Account ID",
                type: "text",
                placeholder: "Enter your E-Football account ID",
                required: true,
                step: 2,
            },
            {
                key: "player_name",
                label: "Profile Name",
                type: "text",
                placeholder: "Optional profile name",
                required: false,
                step: 2,
            },
        ],
        isActive: true,
        sortOrder: 3,
    },
    {
        id: "fallback-category-chatgpt-plus",
        sectionId: "fallback-section-app-premium",
        slug: "chatgpt-plus",
        name: "ChatGPT Plus",
        badge: "AI",
        description: "AI subscription access and renewal offers.",
        heroTitle: "Manage your ChatGPT Plus checkout in the same guided flow",
        heroSubtitle: "Premium app subscriptions can be grouped under their own sections and categories from admin.",
        sectionKey: "app-premium",
        iconKey: "sparkles",
        themeTone: "cyan",
        instructions: [
            "Choose the subscription package you need.",
            "Provide the email or account details required for fulfillment.",
            "Review the order and confirm payment information.",
        ],
        formFields: [
            {
                key: "player_uid",
                label: "Account Email",
                type: "email",
                placeholder: "Enter the account email",
                required: true,
                step: 2,
            },
            {
                key: "player_name",
                label: "Account Name",
                type: "text",
                placeholder: "Optional account name",
                required: false,
                step: 2,
            },
        ],
        isActive: true,
        sortOrder: 4,
    },
];
const fallbackPackages = [
    {
        id: "fallback-package-ff-1",
        packageId: "fallback-package-ff-1",
        name: "Weekly Lite",
        diamonds: 100,
        price: 99,
        oldPrice: 120,
        eta: "1-3 min",
        category: "Starter",
        topupCategoryId: "fallback-category-free-fire",
        badge: "PASS",
    },
    {
        id: "fallback-package-ff-2",
        packageId: "fallback-package-ff-2",
        name: "Monthly Membership",
        diamonds: 500,
        price: 399,
        oldPrice: 449,
        bonus: "+50 Bonus",
        popular: true,
        eta: "3-5 min",
        category: "Popular",
        topupCategoryId: "fallback-category-free-fire",
        badge: "VIP",
    },
    {
        id: "fallback-package-ff-3",
        packageId: "fallback-package-ff-3",
        name: "Evo Access",
        diamonds: 1080,
        price: 799,
        oldPrice: 899,
        eta: "5-7 min",
        category: "Premium",
        topupCategoryId: "fallback-category-free-fire",
        badge: "EVO",
    },
    {
        id: "fallback-package-pubg-1",
        packageId: "fallback-package-pubg-1",
        name: "60 UC",
        diamonds: 60,
        price: 75,
        oldPrice: 85,
        eta: "1-3 min",
        category: "Starter",
        topupCategoryId: "fallback-category-pubg-mobile",
    },
    {
        id: "fallback-package-pubg-2",
        packageId: "fallback-package-pubg-2",
        name: "325 UC",
        diamonds: 325,
        price: 379,
        oldPrice: 420,
        popular: true,
        eta: "3-5 min",
        category: "Popular",
        topupCategoryId: "fallback-category-pubg-mobile",
    },
    {
        id: "fallback-package-efootball-1",
        packageId: "fallback-package-efootball-1",
        name: "130 Coins",
        diamonds: 130,
        price: 129,
        oldPrice: 149,
        eta: "1-3 min",
        category: "Starter",
        topupCategoryId: "fallback-category-e-football",
    },
    {
        id: "fallback-package-efootball-2",
        packageId: "fallback-package-efootball-2",
        name: "550 Coins",
        diamonds: 550,
        price: 499,
        oldPrice: 549,
        popular: true,
        eta: "3-5 min",
        category: "Popular",
        topupCategoryId: "fallback-category-e-football",
    },
    {
        id: "fallback-package-chatgpt-1",
        packageId: "fallback-package-chatgpt-1",
        name: "ChatGPT Plus 1 Month",
        diamonds: 1,
        price: 1999,
        oldPrice: 2199,
        eta: "5-10 min",
        category: "Premium",
        topupCategoryId: "fallback-category-chatgpt-plus",
        badge: "AI",
    },
];
export function getFallbackPackages() {
    return fallbackPackages;
}
export function getFallbackSections() {
    return fallbackSections;
}
export function getFallbackCategories() {
    return fallbackCategories;
}
export function mapOrderRow(row) {
    const accountDetails = isStringRecord(row.account_details)
        ? Object.fromEntries(Object.entries(row.account_details).map(([key, value]) => [key, String(value)]))
        : {};
    return {
        id: row.id,
        orderId: row.order_id,
        categoryId: row.category_id,
        categoryName: row.category_name,
        categorySlug: row.category_slug,
        playerUid: row.player_uid,
        playerServer: row.player_server,
        playerName: row.player_name,
        packageId: row.package_id,
        packageName: row.package_name,
        diamonds: row.diamonds,
        bonusDiamonds: row.bonus_diamonds,
        amountBdt: Number(row.amount_bdt),
        paymentMethod: row.payment_method,
        paymentPhone: row.payment_phone,
        paymentTxnId: row.payment_txnid,
        status: row.status,
        customerEmail: row.customer_email,
        ipAddress: row.ip_address,
        notes: row.notes,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        deliveredAt: row.delivered_at,
        accountDetails,
    };
}
