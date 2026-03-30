import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../auth/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';

const POSContext = createContext(null);

export const POSProvider = ({ children }) => {
  const { token, user } = useAuth();
  const toast = useToast();
  
  const [activeSession, setActiveSession] = useState(null);
  const [activeSale, setActiveSale] = useState(null);
  const [tills, setTills] = useState([]);
  const [tillId, setTillId] = useState(localStorage.getItem('tillId') || null);
  const [loading, setLoading] = useState(false);
  const [lastTouchedId, setLastTouchedId] = useState(null);

  // Initialize: Check for active session if tillId exists
  const checkActiveSession = useCallback(async (selectedTillId) => {
    const id = selectedTillId || tillId;
    if (!token || !id) return;
    try {
      const res = await fetch(`http://localhost:3000/api/tills/sessions/active/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.data) {
        setActiveSession(data.data);
      } else {
        setActiveSession(null);
      }
    } catch (err) {
      console.error('Failed to check active session', err);
    }
  }, [token, tillId]);

  const fetchTills = useCallback(async (outletId) => {
    if (!token || !outletId) return;
    try {
      const res = await fetch(`http://localhost:3000/api/tills/outlet/${outletId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setTills(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch tills', err);
    }
  }, [token]);

  useEffect(() => {
    if (tillId) {
        localStorage.setItem('tillId', tillId);
        checkActiveSession(tillId);
    }
  }, [tillId, checkActiveSession]);

  // Start Session (Open Till)
  const openSession = async (tillId, openingFloat) => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3000/api/tills/sessions/open', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ tillId, openingFloat })
      });
      const data = await res.json();
      if (data.success) {
        setActiveSession(data.data);
        toast.success("Shift started successfully");
        return { success: true };
      } else {
        toast.error(data.message || "Failed to open till");
        return { success: false, error: data.message };
      }
    } catch (err) {
      toast.error("Network error starting shift");
      return { success: false, error: "Network error" };
    } finally {
      setLoading(false);
    }
  };

  // Basket Management
  const initSale = useCallback(async () => {
    if (!activeSession) return null;
    try {
      const res = await fetch('http://localhost:3000/api/sales', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ tillSessionId: activeSession.id })
      });
      const data = await res.json();
      if (data.success) {
          setActiveSale(data.data);
          return data.data;
      }
    } catch (err) {
      toast.error("Error initializing sale");
    }
    return null;
  }, [activeSession, token, toast]);

  const addToCart = async (itemData) => {
    let sale = activeSale;
    if (!sale) {
        sale = await initSale();
    }
    if (!sale) return;

    try {
      const res = await fetch(`http://localhost:3000/api/sales/${sale.id}/items`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(itemData)
      });
      const data = await res.json();
      if (data.success) {
        // Find which line was updated/added to set as lastTouched
        const prevLines = activeSale?.lines || [];
        const newLines = data.data.lines || [];
        
        // Find line with increased qty or new line
        const impactedLine = newLines.find(nl => {
            const ol = prevLines.find(l => l.id === nl.id);
            return !ol || Number(nl.qty) > Number(ol.qty);
        });

        if (impactedLine) setLastTouchedId(impactedLine.id);
        setActiveSale(data.data);
      } else {
        toast.error(data.message || "Error adding item");
      }
    } catch (err) {
      toast.error("Connection error adding item");
    }
  };

  const updateQty = async (lineId, qty) => {
    if (!activeSale) return;
    try {
      const res = await fetch(`http://localhost:3000/api/sales/${activeSale.id}/items/${lineId}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ qty })
      });
      const data = await res.json();
      if (data.success) {
        setLastTouchedId(lineId);
        setActiveSale(data.data);
      }
    } catch (err) {
      toast.error("Error updating quantity");
    }
  };

  const completeSale = async (payments) => {
    if (!activeSale) return { success: false, error: "No active sale" };
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3000/api/sales/${activeSale.id}/pay`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ payments })
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Sale completed successfully");
        setLastTouchedId(null);
        setActiveSale(null);
        return { success: true, data: data.data };
      } else {
        toast.error(data.message || "Checkout failed");
        return { success: false, error: data.message };
      }
    } catch (err) {
      toast.error("Network error during checkout");
      return { success: false, error: "Network error" };
    } finally {
      setLoading(false);
    }
  };

  const resetSale = () => {
      setActiveSale(null);
      setLastTouchedId(null);
  };

  const value = {
    activeSession,
    activeSale,
    tills,
    tillId,
    loading,
    setTillId,
    fetchTills,
    openSession,
    addToCart,
    updateQty,
    completeSale,
    resetSale,
    lastTouchedId,
    isCartEmpty: !activeSale || !activeSale.lines?.length
  };

  return <POSContext.Provider value={value}>{children}</POSContext.Provider>;
};

export const usePOS = () => {
  const context = useContext(POSContext);
  if (!context) throw new Error('usePOS must be used within a POSProvider');
  return context;
};
