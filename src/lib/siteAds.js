export const defaultSiteAdFormState = {
    ad_text: "Get the latest offers and instant delivery updates.",
    ad_link: "https://diamondbd.com/topup",
    bg_color: "#0f172a",
    is_active: true,
};
export function mapSiteAdRow(row) {
    return {
        id: row.id,
        adText: row.ad_text,
        adLink: row.ad_link,
        linkUrl: row.ad_link,
        bgColor: row.bg_color,
        isActive: row.is_active,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}
