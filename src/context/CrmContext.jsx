import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from './AuthContext';
import {
  SAMPLE_ACTIVITIES,
  SAMPLE_CUSTOMERS,
  SAMPLE_FOLLOWUPS,
  SAMPLE_LEADS,
} from '../data/sampleData';

const CrmContext = createContext(null);

const STORAGE_KEYS = {
  customers: 'clienthub_customers_v1',
  leads: 'clienthub_leads_v1',
  followUps: 'clienthub_followups_v1',
  activities: 'clienthub_activities_v1',
};

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function sortByCreatedDesc(items) {
  return [...items].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
}

export function CrmProvider({ children }) {
  const { user, isDemoMode } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [activities, setActivities] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  useEffect(() => {
    if (!user) {
      setCustomers([]);
      setLeads([]);
      setFollowUps([]);
      setActivities([]);
      setDataLoading(false);
      return;
    }

    if (isDemoMode || !db) {
      const initCustomers = readLocal(STORAGE_KEYS.customers, SAMPLE_CUSTOMERS);
      const initLeads = readLocal(STORAGE_KEYS.leads, SAMPLE_LEADS);
      const initFollowUps = readLocal(STORAGE_KEYS.followUps, SAMPLE_FOLLOWUPS);
      const initActivities = readLocal(STORAGE_KEYS.activities, SAMPLE_ACTIVITIES);

      setCustomers(sortByCreatedDesc(initCustomers));
      setLeads(sortByCreatedDesc(initLeads));
      setFollowUps(sortByCreatedDesc(initFollowUps));
      setActivities(sortByCreatedDesc(initActivities));
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    const uid = user.uid;

    const unsubCustomers = onSnapshot(
      query(collection(db, 'customers'), where('userId', '==', uid)),
      (snap) => {
        setCustomers(sortByCreatedDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
        setDataLoading(false);
      },
      () => setDataLoading(false)
    );

    const unsubLeads = onSnapshot(
      query(collection(db, 'leads'), where('userId', '==', uid)),
      (snap) => {
        setLeads(sortByCreatedDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
      }
    );

    const unsubFollowUps = onSnapshot(
      query(collection(db, 'followUps'), where('userId', '==', uid)),
      (snap) => {
        setFollowUps(sortByCreatedDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
      }
    );

    const unsubActivities = onSnapshot(
      query(collection(db, 'activities'), where('userId', '==', uid)),
      (snap) => {
        setActivities(sortByCreatedDesc(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
      }
    );

    return () => {
      unsubCustomers();
      unsubLeads();
      unsubFollowUps();
      unsubActivities();
    };
  }, [user, isDemoMode]);

  const persistLocal = (key, next) => {
    localStorage.setItem(key, JSON.stringify(next));
  };

  const logActivity = async (type, message) => {
    const entry = {
      type,
      message,
      createdAt: new Date().toISOString(),
    };
    if (isDemoMode || !db || !user) {
      const next = [{ id: `act-${Date.now()}`, ...entry }, ...activities].slice(0, 25);
      setActivities(next);
      persistLocal(STORAGE_KEYS.activities, next);
      return;
    }
    await addDoc(collection(db, 'activities'), { ...entry, userId: user.uid });
  };

  // Customers CRUD
  const addCustomer = async (payload) => {
    const record = {
      ...payload,
      totalSpent: Number(payload.totalSpent) || 0,
      createdAt: new Date().toISOString(),
    };
    if (isDemoMode || !db) {
      const next = [{ id: `cust-${Date.now()}`, ...record }, ...customers];
      setCustomers(next);
      persistLocal(STORAGE_KEYS.customers, next);
    } else {
      await addDoc(collection(db, 'customers'), { ...record, userId: user.uid });
    }
    await logActivity('customer', `Added customer ${payload.name} (${payload.company})`);
    addToast('Customer added successfully');
  };

  const updateCustomer = async (id, payload) => {
    const updates = { ...payload, totalSpent: Number(payload.totalSpent) || 0 };
    if (isDemoMode || !db) {
      const next = customers.map((c) => (c.id === id ? { ...c, ...updates } : c));
      setCustomers(next);
      persistLocal(STORAGE_KEYS.customers, next);
    } else {
      await updateDoc(doc(db, 'customers', id), updates);
    }
    await logActivity('customer', `Updated customer profile: ${payload.name}`);
    addToast('Customer updated');
  };

  const deleteCustomer = async (id, name) => {
    if (isDemoMode || !db) {
      const next = customers.filter((c) => c.id !== id);
      setCustomers(next);
      persistLocal(STORAGE_KEYS.customers, next);
    } else {
      await deleteDoc(doc(db, 'customers', id));
    }
    await logActivity('customer', `Removed customer ${name || ''}`);
    addToast('Customer deleted');
  };

  // Leads CRUD
  const addLead = async (payload) => {
    const record = {
      ...payload,
      dealValue: Number(payload.dealValue) || 0,
      createdAt: new Date().toISOString(),
    };
    if (isDemoMode || !db) {
      const next = [{ id: `lead-${Date.now()}`, ...record }, ...leads];
      setLeads(next);
      persistLocal(STORAGE_KEYS.leads, next);
    } else {
      await addDoc(collection(db, 'leads'), { ...record, userId: user.uid });
    }
    await logActivity('lead', `New lead added: ${payload.name} (${payload.company})`);
    addToast('Lead added successfully');
  };

  const updateLead = async (id, payload) => {
    const updates = { ...payload };
    if (updates.dealValue !== undefined) {
      updates.dealValue = Number(updates.dealValue) || 0;
    }
    if (isDemoMode || !db) {
      const next = leads.map((l) => (l.id === id ? { ...l, ...updates } : l));
      setLeads(next);
      persistLocal(STORAGE_KEYS.leads, next);
    } else {
      await updateDoc(doc(db, 'leads', id), updates);
    }
    addToast('Lead updated');
  };

  const updateLeadStatus = async (lead, newStatus) => {
    if (lead.status === newStatus) return;
    if (isDemoMode || !db) {
      const next = leads.map((l) => (l.id === lead.id ? { ...l, status: newStatus } : l));
      setLeads(next);
      persistLocal(STORAGE_KEYS.leads, next);
    } else {
      await updateDoc(doc(db, 'leads', lead.id), { status: newStatus });
    }
    await logActivity('lead', `${lead.name} moved to ${newStatus}`);
    addToast(`Lead moved to ${newStatus}`);
  };

  const convertLeadToCustomer = async (lead) => {
    await updateLeadStatus(lead, 'Converted');
    const alreadyExists = customers.some(
      (c) => c.email.toLowerCase() === lead.email.toLowerCase()
    );
    if (!alreadyExists) {
      await addCustomer({
        name: lead.name,
        email: lead.email,
        phone: lead.phone || '+1 (555) 000-0000',
        company: lead.company,
        location: 'United States',
        category: 'SaaS',
        status: 'Active',
        totalSpent: Number(lead.dealValue) || 0,
        notes: `Converted from lead (${lead.source}). ${lead.notes || ''}`.trim(),
      });
    }
  };

  const deleteLead = async (id, name) => {
    if (isDemoMode || !db) {
      const next = leads.filter((l) => l.id !== id);
      setLeads(next);
      persistLocal(STORAGE_KEYS.leads, next);
    } else {
      await deleteDoc(doc(db, 'leads', id));
    }
    await logActivity('lead', `Deleted lead ${name || ''}`);
    addToast('Lead deleted');
  };

  // Follow-ups CRUD
  const addFollowUp = async (payload) => {
    const record = {
      ...payload,
      status: payload.status || 'Pending',
      createdAt: new Date().toISOString(),
    };
    if (isDemoMode || !db) {
      const next = [{ id: `fu-${Date.now()}`, ...record }, ...followUps];
      setFollowUps(next);
      persistLocal(STORAGE_KEYS.followUps, next);
    } else {
      await addDoc(collection(db, 'followUps'), { ...record, userId: user.uid });
    }
    await logActivity('followup', `Scheduled follow-up: ${payload.title}`);
    addToast('Follow-up scheduled');
  };

  const updateFollowUp = async (id, payload) => {
    if (isDemoMode || !db) {
      const next = followUps.map((f) => (f.id === id ? { ...f, ...payload } : f));
      setFollowUps(next);
      persistLocal(STORAGE_KEYS.followUps, next);
    } else {
      await updateDoc(doc(db, 'followUps', id), payload);
    }
    addToast('Follow-up updated');
  };

  const toggleFollowUpStatus = async (item) => {
    const nextStatus = item.status === 'Completed' ? 'Pending' : 'Completed';
    if (isDemoMode || !db) {
      const next = followUps.map((f) => (f.id === item.id ? { ...f, status: nextStatus } : f));
      setFollowUps(next);
      persistLocal(STORAGE_KEYS.followUps, next);
    } else {
      await updateDoc(doc(db, 'followUps', item.id), { status: nextStatus });
    }
    await logActivity(
      'followup',
      nextStatus === 'Completed'
        ? `Completed follow-up: ${item.title}`
        : `Reopened follow-up: ${item.title}`
    );
    addToast(nextStatus === 'Completed' ? 'Marked as completed' : 'Marked as pending');
  };

  const deleteFollowUp = async (id) => {
    if (isDemoMode || !db) {
      const next = followUps.filter((f) => f.id !== id);
      setFollowUps(next);
      persistLocal(STORAGE_KEYS.followUps, next);
    } else {
      await deleteDoc(doc(db, 'followUps', id));
    }
    addToast('Follow-up deleted');
  };

  const seedSampleData = async () => {
    if (isDemoMode || !db || !user) {
      setCustomers(SAMPLE_CUSTOMERS);
      setLeads(SAMPLE_LEADS);
      setFollowUps(SAMPLE_FOLLOWUPS);
      setActivities(SAMPLE_ACTIVITIES);
      persistLocal(STORAGE_KEYS.customers, SAMPLE_CUSTOMERS);
      persistLocal(STORAGE_KEYS.leads, SAMPLE_LEADS);
      persistLocal(STORAGE_KEYS.followUps, SAMPLE_FOLLOWUPS);
      persistLocal(STORAGE_KEYS.activities, SAMPLE_ACTIVITIES);
      addToast('Sample CRM data restored');
      return;
    }

    const batch = writeBatch(db);
    SAMPLE_CUSTOMERS.forEach(({ id, ...item }) => {
      batch.set(doc(collection(db, 'customers')), { ...item, userId: user.uid });
    });
    SAMPLE_LEADS.forEach(({ id, ...item }) => {
      batch.set(doc(collection(db, 'leads')), { ...item, userId: user.uid });
    });
    SAMPLE_FOLLOWUPS.forEach(({ id, ...item }) => {
      batch.set(doc(collection(db, 'followUps')), { ...item, userId: user.uid });
    });
    SAMPLE_ACTIVITIES.forEach(({ id, ...item }) => {
      batch.set(doc(collection(db, 'activities')), { ...item, userId: user.uid });
    });
    await batch.commit();
    addToast('Sample data loaded into Firestore');
  };

  return (
    <CrmContext.Provider
      value={{
        customers,
        leads,
        followUps,
        activities,
        dataLoading,
        globalSearch,
        setGlobalSearch,
        toasts,
        addToast,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addLead,
        updateLead,
        updateLeadStatus,
        convertLeadToCustomer,
        deleteLead,
        addFollowUp,
        updateFollowUp,
        toggleFollowUpStatus,
        deleteFollowUp,
        seedSampleData,
      }}
    >
      {children}
    </CrmContext.Provider>
  );
}

export function useCrm() {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrm must be used inside CrmProvider');
  return ctx;
}
