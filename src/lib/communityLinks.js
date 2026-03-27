export const communityPlatformOptions = [
    { value: "discord", label: "Discord" },
    { value: "whatsapp", label: "WhatsApp" },
    { value: "telegram", label: "Telegram" },
];
export function mapCommunityLinkRow(row) {
    return {
        id: row.id,
        platformName: row.platform_name,
        title: row.title,
        description: row.description,
        buttonText: row.button_text,
        linkUrl: row.link_url,
        isActive: row.is_active,
        icon: row.icon,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}
