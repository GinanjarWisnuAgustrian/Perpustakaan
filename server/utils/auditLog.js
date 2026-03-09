import pool from '../db.js';

/**
 * Log payment-related actions for audit trail
 */
export const logPaymentAction = async (paymentId, adminId, action, oldValue = null, newValue = null, req = null) => {
  try {
    const ipAddress = req?.ip || req?.connection?.remoteAddress || null;
    const userAgent = req?.get('user-agent') || null;

    await pool.execute(
      `INSERT INTO payment_audit_log (payment_id, admin_id, action, old_value, new_value, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        paymentId,
        adminId,
        action,
        oldValue ? JSON.stringify(oldValue) : null,
        newValue ? JSON.stringify(newValue) : null,
        ipAddress,
        userAgent
      ]
    );

    console.log(`Audit log created: Payment ${paymentId} - ${action} by admin ${adminId}`);
  } catch (error) {
    console.error('Error creating audit log:', error);
    // Don't throw - audit logging shouldn't break the main operation
  }
};

/**
 * Get audit log for a specific payment
 */
export const getPaymentAuditLog = async (paymentId) => {
  try {
    const [logs] = await pool.execute(
      `SELECT pal.*, u.name as admin_name, u.email as admin_email
       FROM payment_audit_log pal
       LEFT JOIN users u ON pal.admin_id = u.id
       WHERE pal.payment_id = ?
       ORDER BY pal.created_at DESC`,
      [paymentId]
    );

    return logs;
  } catch (error) {
    console.error('Error fetching audit log:', error);
    return [];
  }
};
