const fs = require('fs');
const enPath = 'locales/en.json';
const hiPath = 'locales/hi.json';
const en = JSON.parse(fs.readFileSync(enPath, 'utf8'));
const hi = JSON.parse(fs.readFileSync(hiPath, 'utf8'));

en.admin = {
  users: {
    title: 'System Users & Access',
    subtitle: 'Manage staff credentials, assigned operational roles, and account statuses.',
    addStaff: 'Add Staff User',
    employeeCode: 'Employee Code',
    userName: 'User Name',
    email: 'Email',
    phone: 'Phone',
    role: 'Assigned Role',
    status: 'Status',
    joinedDate: 'Joined Date',
    actions: 'Actions',
    loading: 'Loading users...',
    noUsers: 'No users found.',
    active: 'Active',
    inactive: 'Inactive',
    activate: 'Activate',
    deactivate: 'Deactivate',
    createTitle: 'Create Staff User',
    fullName: 'Full Name *',
    emailAddress: 'Email Address *',
    tempPassword: 'Temporary Password *',
    createBtn: 'Create Account',
    creatingBtn: 'Creating...'
  },
  roles: {
    title: 'Role Permission Matrix',
    subtitle: 'Configure granular access permissions across workspaces and modules.',
    loading: 'Loading role permissions...',
    module: 'Permission Module',
    category: 'Category',
    system: 'system',
    custom: 'custom',
    note: 'Note: System Admin role retains irrevocable system-wide authority.',
    save: 'Save'
  },
  settings: {
    title: 'System Configuration & Policies',
    subtitle: 'Customize enterprise entity info, challan headers, credit defaults, and inventory thresholds.',
    loading: 'Loading configuration...',
    identity: 'Business & Challan Header Identity',
    companyEn: 'Company Name (English)',
    companyHi: 'Company Name (Hindi)',
    phone: 'Office / Warehouse Phone',
    supportEmail: 'Support Email',
    address: 'Registered Godown Address',
    policies: 'Operational Policies & Limits',
    creditPeriod: 'Default Credit Period (Days)',
    creditHelp: 'Default credit repayment window for new clients',
    lowStock: 'Low Stock Threshold (Sets)',
    lowStockHelp: 'Triggers warning banner on warehouse stock view',
    units: 'Monetary Units',
    baseCurrency: 'Base Currency',
    symbol: 'Symbol',
    saveBtn: 'Save Configuration',
    savingBtn: 'Saving Policies...'
  },
  audit: {
    title: 'System Security & Audit Trail',
    subtitle: 'Immutable chronicle of user logins, dispatches, stock changes, and financial claims.',
    filterAction: 'Filter action (e.g. login, create)...',
    timestamp: 'Timestamp',
    action: 'Action',
    entity: 'Entity',
    operator: 'Operator / Role',
    ip: 'IP Address',
    status: 'Status',
    loading: 'Loading audit trail...',
    noLogs: 'No audit records logged yet.'
  }
};

hi.admin = {
  users: {
    title: 'सिस्टम उपयोगकर्ता और पहुंच',
    subtitle: 'कर्मचारी क्रेडेंशियल्स, असाइन की गई परिचालन भूमिकाओं और खाता स्थितियों का प्रबंधन करें।',
    addStaff: 'स्टाफ उपयोगकर्ता जोड़ें',
    employeeCode: 'कर्मचारी कोड',
    userName: 'उपयोगकर्ता नाम',
    email: 'ईमेल',
    phone: 'फ़ोन',
    role: 'भूमिका',
    status: 'स्थिति',
    joinedDate: 'शामिल होने की तिथि',
    actions: 'कार्रवाई',
    loading: 'उपयोगकर्ता लोड हो रहे हैं...',
    noUsers: 'कोई उपयोगकर्ता नहीं मिला।',
    active: 'सक्रिय',
    inactive: 'निष्क्रिय',
    activate: 'सक्रिय करें',
    deactivate: 'निष्क्रिय करें',
    createTitle: 'स्टाफ उपयोगकर्ता बनाएँ',
    fullName: 'पूरा नाम *',
    emailAddress: 'ईमेल पता *',
    tempPassword: 'अस्थायी पासवर्ड *',
    createBtn: 'खाता बनाएँ',
    creatingBtn: 'बनाया जा रहा है...'
  },
  roles: {
    title: 'भूमिका अनुमति मैट्रिक्स',
    subtitle: 'कार्यस्थानों और मॉड्यूल में अनुमतियों को कॉन्फ़िगर करें।',
    loading: 'अनुमतियाँ लोड हो रही हैं...',
    module: 'अनुमति मॉड्यूल',
    category: 'श्रेणी',
    system: 'सिस्टम',
    custom: 'कस्टम',
    note: 'नोट: सिस्टम व्यवस्थापक भूमिका के पास सिस्टम-व्यापी अधिकार है।',
    save: 'सहेजें'
  },
  settings: {
    title: 'सिस्टम कॉन्फ़िगरेशन और नीतियां',
    subtitle: 'एंटरप्राइज़ इकाई जानकारी, चालान हेडर, क्रेडिट डिफ़ॉल्ट और इन्वेंट्री थ्रेशोल्ड कस्टमाइज़ करें।',
    loading: 'कॉन्फ़िगरेशन लोड हो रहा है...',
    identity: 'व्यवसाय और चालान हेडर पहचान',
    companyEn: 'कंपनी का नाम (अंग्रेजी)',
    companyHi: 'कंपनी का नाम (हिंदी)',
    phone: 'कार्यालय / गोदाम फोन',
    supportEmail: 'सहायता ईमेल',
    address: 'पंजीकृत गोदाम का पता',
    policies: 'परिचालन नीतियां और सीमाएं',
    creditPeriod: 'डिफ़ॉल्ट क्रेडिट अवधि (दिन)',
    creditHelp: 'नए ग्राहकों के लिए डिफ़ॉल्ट क्रेडिट पुनर्भुगतान विंडो',
    lowStock: 'कम स्टॉक सीमा (सेट)',
    lowStockHelp: 'गोदाम स्टॉक दृश्य पर चेतावनी बैनर ट्रिगर करता है',
    units: 'मौद्रिक इकाइयां',
    baseCurrency: 'मूल मुद्रा',
    symbol: 'प्रतीक',
    saveBtn: 'कॉन्फ़िगरेशन सहेजें',
    savingBtn: 'नीतियां सहेजी जा रही हैं...'
  },
  audit: {
    title: 'सिस्टम सुरक्षा और ऑडिट ट्रेल',
    subtitle: 'उपयोगकर्ता लॉगिन, प्रेषण, स्टॉक परिवर्तन और वित्तीय दावों का रिकॉर्ड।',
    filterAction: 'कार्रवाई फ़िल्टर करें (जैसे लॉगिन, बनाएँ)...',
    timestamp: 'समय',
    action: 'कार्रवाई',
    entity: 'इकाई',
    operator: 'ऑपरेटर / भूमिका',
    ip: 'आईपी पता',
    status: 'स्थिति',
    loading: 'ऑडिट ट्रेल लोड हो रहा है...',
    noLogs: 'अभी तक कोई ऑडिट रिकॉर्ड लॉग नहीं किया गया है।'
  }
};

fs.writeFileSync(enPath, JSON.stringify(en, null, 2));
fs.writeFileSync(hiPath, JSON.stringify(hi, null, 2));
