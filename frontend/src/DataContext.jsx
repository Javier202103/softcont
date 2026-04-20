/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const DataContext = createContext();

const API_URL = 'http://127.0.0.1:8000/api';
const FETCH_TIMEOUT = 15000;

export const DataProvider = ({ children }) => {
  // Global App States
  const [appState, setAppState] = useState('splash');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(false);
  const [toast, setToast] = useState(null);

  // Data Store
  const [products, setProducts] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [kpis, setKpis] = useState({ cash_equivalent: 0, accounts_receivable: 0, inventory_value: 0, current_liabilities: 0 });
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [journalEntries, setJournalEntries] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [roles, setRoles] = useState([]);
  const [generalLedger, setGeneralLedger] = useState([]);
  
  // Collaborative Store
  const [chatMessages, setChatMessages] = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [projectTasks, setProjectTasks] = useState([]);
  
  const autoClockRef = useRef(false);
  const prevChatCountRef = useRef(0);
  
  useEffect(() => {
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const getHeaders = useCallback(() => ({
    'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
    'Content-Type': 'application/json'
  }), []);

  const logout = useCallback(() => {
    localStorage.clear();
    setUser(null);
    setAppState('auth');
    autoClockRef.current = false;
  }, []);

  const fetchData = useCallback(async () => {
    const token = localStorage.getItem('access_token');
    if (!token) return;

    setLoading(true);
    setApiError(false);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT);

    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const meRes = await fetch(`${API_URL}/auth/me/`, { headers, signal: controller.signal });
      
      if (meRes.status === 401) {
        logout();
        return;
      }

      if (!meRes.ok) throw new Error("Auth Failed");
      const me = await meRes.json();
      
      if (!me.is_clocked_in && !autoClockRef.current && appState === 'dashboard') {
        autoClockRef.current = true;
      }

      const endpoints = [
        ['products', `${API_URL}/products/`],
        ['accounts', `${API_URL}/accounts/`],
        ['users', `${API_URL}/users/`],
        ['kpis', `${API_URL}/reports/dashboard-kpis/`],
        ['customers', `${API_URL}/customers/`],
        ['suppliers', `${API_URL}/suppliers/`],
        ['invoices', `${API_URL}/invoices/`],
        ['roles', `${API_URL}/roles/`],
        ['ledger', `${API_URL}/reports/general-ledger/`],
        ['audit', `${API_URL}/audit-logs/`],
        ['journal', `${API_URL}/journal-entries/`],
        ['chat', `${API_URL}/chat-messages/`],
        ['attendances', `${API_URL}/attendance/`],
        ['calendar', `${API_URL}/calendar-events/`],
        ['projects', `${API_URL}/project-tasks/`]
      ];

      const results = await Promise.all(
        endpoints.map(([, url]) =>
          fetch(url, { headers, signal: controller.signal })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null)
        )
      );

      if (Array.isArray(results[0])) setProducts(results[0]);
      if (Array.isArray(results[1])) setAccounts(results[1]);
      if (Array.isArray(results[2])) setEmployees(results[2]);
      if (results[3]) setKpis(results[3]);
      if (Array.isArray(results[4])) setCustomers(results[4]);
      if (Array.isArray(results[5])) setSuppliers(results[5]);
      if (Array.isArray(results[6])) setInvoices(results[6]);
      if (Array.isArray(results[7])) setRoles(results[7]);
      if (Array.isArray(results[8])) setGeneralLedger(results[8]);
      if (Array.isArray(results[9])) setAuditLogs(results[9]);
      if (Array.isArray(results[10])) setJournalEntries(results[10]);
      if (Array.isArray(results[11])) {
        // Notification Logic
        if (results[11].length > prevChatCountRef.current && prevChatCountRef.current > 0) {
          const newMsg = results[11][0]; // Assuming order by -created_at
          if (newMsg.sender_name !== me.username) {
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification('Nuevo mensaje en Aeterno', {
                body: `${newMsg.sender_name}: ${newMsg.content}`,
                icon: '/favicon.ico'
              });
            } else {
              setToast({ message: `💬 Mensaje de ${newMsg.sender_name}`, type: 'success' });
              setTimeout(() => setToast(null), 4000);
            }
          }
        }
        prevChatCountRef.current = results[11].length;
        setChatMessages(results[11]);
      }
      if (Array.isArray(results[12])) setAttendances(results[12]);
      if (Array.isArray(results[13])) setCalendarEvents(results[13]);
      if (Array.isArray(results[14])) setProjectTasks(results[14]);

      if (me.business_profile) {
        const profRes = await fetch(`${API_URL}/business-profiles/${me.business_profile}/`, { headers, signal: controller.signal });
        if (profRes.ok) {
          const prof = await profRes.json();
          me.business_profile_details = prof;
        }
      }
      
      setUser(me);
      setApiError(false);
    } catch (err) {
      console.error("Fetch Data Error:", err);
      if (!user) setApiError(true);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }, [user, appState, logout]);

  const handleClockToggle = useCallback(async (forcedAction = null, silent = false) => {
    const action = forcedAction || (user?.is_clocked_in ? 'clock_out' : 'clock_in');
    try {
      const res = await fetch(`${API_URL}/attendance/`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ action })
      });
      if (res.ok) {
        if (!silent) showToast(action === 'clock_in' ? '¡Entrada registrada!' : '¡Salida registrada!');
        fetchData(); 
      }
    } catch (err) { console.error(err); }
  }, [user, getHeaders, showToast, fetchData]);

  useEffect(() => {
    if (localStorage.getItem('access_token') && appState === 'dashboard') {
        fetchData();
        const interval = setInterval(fetchData, 45000);
        return () => clearInterval(interval);
    }
  }, [appState, fetchData]);

  const value = {
    appState, setAppState,
    user, setUser,
    loading, setLoading,
    apiError,
    toast, showToast,
    products, accounts, employees, kpis, invoices, customers, suppliers, roles, generalLedger, auditLogs, journalEntries,
    chatMessages,
    attendances,
    calendarEvents,
    projectTasks,
    fetchData,
    handleClockToggle,
    logout,
    API_URL,
    getHeaders
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within DataProvider");
  return context;
};
