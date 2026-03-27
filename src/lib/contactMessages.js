export function mapContactRow(row) {
    return {
        id: row.id,
        name: row.name,
        email: row.email,
        subject: row.subject,
        message: row.message,
        status: row.status,
        adminReply: row.admin_reply,
        sourcePath: row.source_path,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        repliedAt: row.replied_at,
    };
}
