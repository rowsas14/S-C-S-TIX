const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Returns & Exchange API Service
 */
export const returnsService = {
  /**
   * Search for completed sales by reference or customer
   */
  async searchSales(query, token) {
    if (!query || query.length < 3) return [];
    try {
      const res = await fetch(`${API_BASE_URL}/sales/search?q=${encodeURIComponent(query)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      return data.success ? data.data : [];
    } catch (err) {
      console.error('Search sales error:', err);
      return [];
    }
  },

  /**
   * Get full details of a specific sale (Receipt data)
   */
  async getSaleDetails(saleId, token) {
    try {
      const res = await fetch(`${API_BASE_URL}/sales/${saleId}/receipt`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      return data; // This endpoint returns the sale object directly in this backend
    } catch (err) {
      console.error('Get sale details error:', err);
      return null;
    }
  },

  /**
   * Search for products/variants for exchange substitutions
   */
  async searchProducts(query, token, outletId) {
    if (!query || query.length < 2) return [];
    try {
      const res = await fetch(`${API_BASE_URL}/products?search=${encodeURIComponent(query)}${outletId ? `&outletId=${outletId}` : ''}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      return data.success ? data.data : [];
    } catch (err) {
      console.error('Search products error:', err);
      return [];
    }
  },

  /**
   * Process a standard refund
   */
  async processReturn(payload, token) {
    try {
      const res = await fetch(`${API_BASE_URL}/returns`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });
      return await res.json();
    } catch (err) {
      console.error('Process return error:', err);
      return { success: false, message: 'Network error processing return' };
    }
  },

  /**
   * Process an exchange (Return + Replacement)
   */
  async processExchange(payload, token) {
    try {
      const res = await fetch(`${API_BASE_URL}/returns/exchange`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });
      return await res.json();
    } catch (err) {
      console.error('Process exchange error:', err);
      return { success: false, message: 'Network error processing exchange' };
    }
  }
};
