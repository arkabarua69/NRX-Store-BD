export const bannerImageBucket = "homepage-banners";
export const defaultBannerFormState = {
    image_url: "",
    is_active: true,
    sort_order: "1",
};
export function mapBannerRow(row) {
    return {
        id: row.id,
        imageUrl: row.image_url,
        isActive: row.is_active,
        sortOrder: row.sort_order,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}
