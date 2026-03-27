import { BadgeCheck, Crown, Flame, Gamepad2, Gem, Gift, PackageSearch, Rocket, ShieldCheck, Sparkles, Star, Sword, TimerReset, Tv, WalletCards, Zap, } from "lucide-react";
import { getSupabaseStorageBaseUrl } from "./supabase";
const iconMap = {
    flame: Flame,
    zap: Zap,
    crown: Crown,
    sparkles: Sparkles,
    rocket: Rocket,
    shield: ShieldCheck,
    gamepad: Gamepad2,
    gem: Gem,
    sword: Sword,
    star: Star,
    wallet: WalletCards,
    badge: BadgeCheck,
    tv: Tv,
    timer: TimerReset,
    gift: Gift,
    package: PackageSearch,
};
const toneMap = {
    rose: { artClassName: "bg-[linear-gradient(135deg,#eef2ff,#c7d2fe)] text-indigo-600" },
    red: { artClassName: "bg-[linear-gradient(135deg,#e0e7ff,#a5b4fc)] text-indigo-700" },
    amber: { artClassName: "bg-[linear-gradient(135deg,#fff7ed,#fed7aa)] text-orange-700" },
    emerald: { artClassName: "bg-[linear-gradient(135deg,#ecfdf5,#bbf7d0)] text-emerald-700" },
    sky: { artClassName: "bg-[linear-gradient(135deg,#eff6ff,#bfdbfe)] text-sky-700" },
    cyan: { artClassName: "bg-[linear-gradient(135deg,#ecfeff,#bae6fd)] text-cyan-700" },
    indigo: { artClassName: "bg-[linear-gradient(135deg,#eef2ff,#c7d2fe)] text-indigo-700" },
    violet: { artClassName: "bg-[linear-gradient(135deg,#f5f3ff,#ddd6fe)] text-violet-700" },
    slate: { artClassName: "bg-[linear-gradient(135deg,#f8fafc,#e2e8f0)] text-slate-700" },
};
const defaultServerOptions = [
    { value: "BD", label: "Bangladesh" },
    { value: "IND", label: "India" },
    { value: "SG", label: "Singapore" },
    { value: "ME", label: "Malaysia" },
    { value: "BR", label: "Brazil" },
    { value: "NA", label: "North America" },
    { value: "OTHER", label: "Other" },
];
export const categoryIconOptions = Object.keys(iconMap);
export const categoryToneOptions = Object.keys(toneMap);
function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
function pickString(value, fallback) {
    return typeof value === "string" && value.trim() ? value : fallback;
}
export function getCategoryIcon(iconKey) {
    return iconMap[iconKey] || Gem;
}
export const categoryImageBucket = "category-images";
export function resolveCategoryImageUrl(imageUrl) {
    const value = imageUrl?.trim();
    if (!value) {
        return undefined;
    }
    if (/^(https?:|data:|blob:)/i.test(value)) {
        return value;
    }
    const baseUrl = getSupabaseStorageBaseUrl().replace(/\/$/, "");
    if (!baseUrl) {
        return value;
    }
    if (value.startsWith("/storage/")) {
        return `${baseUrl}${value}`;
    }
    return `${baseUrl}/storage/v1/object/public/${categoryImageBucket}/${value.replace(/^\/+/, "")}`;
}
export function getCategoryTone(themeTone) {
    return toneMap[themeTone] || toneMap.rose;
}
export function buildCategoryHref(slug) {
    return `/topup/${slug}`;
}
export function createDefaultFormFields() {
    return [
        {
            key: "player_uid",
            label: "Player UID",
            type: "text",
            placeholder: "Enter your player UID",
            required: true,
            step: 2,
        },
        {
            key: "player_server",
            label: "Server",
            type: "select",
            required: true,
            step: 2,
            options: defaultServerOptions,
        },
        {
            key: "player_name",
            label: "Player Name",
            type: "text",
            placeholder: "Optional in-game name",
            required: false,
            step: 2,
        },
    ];
}
export function parseCategoryInstructions(value) {
    if (!Array.isArray(value)) {
        return [];
    }
    return value
        .filter((item) => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean);
}
function parseFieldOptions(value) {
    if (!Array.isArray(value)) {
        return undefined;
    }
    const nextOptions = value
        .filter(isRecord)
        .map((item) => ({
        value: pickString(item.value, ""),
        label: pickString(item.label, ""),
    }))
        .filter((item) => item.value && item.label);
    return nextOptions.length ? nextOptions : undefined;
}
export function parseCategoryFormFields(value) {
    if (!Array.isArray(value)) {
        return createDefaultFormFields();
    }
    const nextFields = value.reduce((accumulator, item) => {
        if (!isRecord(item)) {
            return accumulator;
        }
        const type = pickString(item.type, "text");
        if (!["text", "email", "number", "select", "textarea"].includes(type)) {
            return accumulator;
        }
        const key = pickString(item.key, "");
        const label = pickString(item.label, "");
        if (!key || !label) {
            return accumulator;
        }
        const options = parseFieldOptions(item.options);
        const nextField = {
            key,
            label,
            type: type,
            required: typeof item.required === "boolean" ? item.required : false,
            step: item.step === 3 ? 3 : 2,
        };
        if (typeof item.placeholder === "string") {
            nextField.placeholder = item.placeholder;
        }
        if (typeof item.helperText === "string") {
            nextField.helperText = item.helperText;
        }
        if (options?.length) {
            nextField.options = options;
        }
        accumulator.push(nextField);
        return accumulator;
    }, []);
    return nextFields.length ? nextFields : createDefaultFormFields();
}
export function createCategoryFormFieldsText(category) {
    return JSON.stringify(category?.formFields || createDefaultFormFields(), null, 2);
}
export function createCategoryInstructionsText(category) {
    return (category?.instructions || []).join("\n");
}
