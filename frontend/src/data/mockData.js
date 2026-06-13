export const sampleCustomers = [
  {
    id: 1,
    customer_id: 'CUS-1001',
    customer_name: 'Aarav Sharma',
    email: 'aarav.sharma@example.com',
    gender: 'Male',
    age: 34,
    tenure: 8,
    monthly_charges: 89.5,
    total_charges: 716,
    contract_type: 'Month-to-month',
    internet_service: 'Fiber optic',
    payment_method: 'Electronic check',
    tech_support: 'No',
    online_security: 'No',
    support_tickets: 4,
    churn_status: 'At Risk',
    created_at: '2026-05-22T08:30:00Z',
  },
  {
    id: 2,
    customer_id: 'CUS-1002',
    customer_name: 'Maya Patel',
    email: 'maya.patel@example.com',
    gender: 'Female',
    age: 41,
    tenure: 38,
    monthly_charges: 63.25,
    total_charges: 2403.5,
    contract_type: 'Two year',
    internet_service: 'DSL',
    payment_method: 'Credit card',
    tech_support: 'Yes',
    online_security: 'Yes',
    support_tickets: 1,
    churn_status: 'Active',
    created_at: '2026-04-18T10:15:00Z',
  },
  {
    id: 3,
    customer_id: 'CUS-1003',
    customer_name: 'Rohan Mehta',
    email: 'rohan.mehta@example.com',
    gender: 'Male',
    age: 57,
    tenure: 16,
    monthly_charges: 102.4,
    total_charges: 1638.4,
    contract_type: 'Month-to-month',
    internet_service: 'Fiber optic',
    payment_method: 'Bank transfer',
    tech_support: 'No',
    online_security: 'Yes',
    support_tickets: 5,
    churn_status: 'At Risk',
    created_at: '2026-03-06T13:00:00Z',
  },
  {
    id: 4,
    customer_id: 'CUS-1004',
    customer_name: 'Neha Iyer',
    email: 'neha.iyer@example.com',
    gender: 'Female',
    age: 29,
    tenure: 24,
    monthly_charges: 51.75,
    total_charges: 1242,
    contract_type: 'One year',
    internet_service: 'DSL',
    payment_method: 'Mailed check',
    tech_support: 'Yes',
    online_security: 'No',
    support_tickets: 0,
    churn_status: 'Active',
    created_at: '2026-02-14T09:45:00Z',
  },
  {
    id: 5,
    customer_id: 'CUS-1005',
    customer_name: 'Kabir Khan',
    email: 'kabir.khan@example.com',
    gender: 'Male',
    age: 48,
    tenure: 4,
    monthly_charges: 95,
    total_charges: 380,
    contract_type: 'Month-to-month',
    internet_service: 'Fiber optic',
    payment_method: 'Electronic check',
    tech_support: 'No',
    online_security: 'No',
    support_tickets: 6,
    churn_status: 'Churned',
    created_at: '2026-01-28T16:20:00Z',
  },
  {
    id: 6,
    customer_id: 'CUS-1006',
    customer_name: 'Ananya Rao',
    email: 'ananya.rao@example.com',
    gender: 'Female',
    age: 36,
    tenure: 55,
    monthly_charges: 78.2,
    total_charges: 4301,
    contract_type: 'Two year',
    internet_service: 'Fiber optic',
    payment_method: 'Credit card',
    tech_support: 'Yes',
    online_security: 'Yes',
    support_tickets: 1,
    churn_status: 'Active',
    created_at: '2025-12-02T11:10:00Z',
  },
];

export const churnTrendData = [
  { name: 'Jan', rate: 3.8, customers: 4960, revenue: 302000 },
  { name: 'Feb', rate: 4.1, customers: 5050, revenue: 309500 },
  { name: 'Mar', rate: 4.6, customers: 5120, revenue: 315400 },
  { name: 'Apr', rate: 5.0, customers: 5195, revenue: 322200 },
  { name: 'May', rate: 4.4, customers: 5260, revenue: 329100 },
  { name: 'Jun', rate: 4.2, customers: 5310, revenue: 333600 },
  { name: 'Jul', rate: 3.9, customers: 5380, revenue: 339700 },
  { name: 'Aug', rate: 4.0, customers: 5455, revenue: 345900 },
  { name: 'Sep', rate: 4.3, customers: 5520, revenue: 352800 },
  { name: 'Oct', rate: 3.7, customers: 5600, revenue: 361200 },
  { name: 'Nov', rate: 3.6, customers: 5665, revenue: 368100 },
  { name: 'Dec', rate: 3.9, customers: 5740, revenue: 375400 },
];

export const riskDistData = [
  { name: 'Active', value: 3920, color: '#22c55e' },
  { name: 'At Risk', value: 1280, color: '#eab308' },
  { name: 'Churned', value: 540, color: '#ef4444' },
];

export const revenueAtRiskData = [
  { product: 'Fiber optic', active: 286000, risk: 78200 },
  { product: 'DSL', active: 146000, risk: 24800 },
  { product: 'No internet', active: 42000, risk: 6200 },
  { product: 'Add-ons', active: 96000, risk: 31400 },
];

export const modelRows = [
  { name: 'XGBoost v2.1', status: 'Active', accuracy: '95.6%', date: '2026-05-15' },
  { name: 'RandomForest v1.9', status: 'Ready', accuracy: '94.2%', date: '2026-05-10' },
  { name: 'LogReg v1.0', status: 'Legacy', accuracy: '89.1%', date: '2026-04-22' },
];

export const systemUsers = [
  { name: 'Priya Nair', role: 'Admin', email: 'priya@churnshield.local', status: 'Active' },
  { name: 'Vikram Singh', role: 'Analyst', email: 'vikram@churnshield.local', status: 'Active' },
  { name: 'Sara Thomas', role: 'Viewer', email: 'sara@churnshield.local', status: 'Invited' },
];

export const calculatePrediction = (customer) => {
  let score = 0.12;

  if (customer.contract_type === 'Month-to-month') score += 0.25;
  if (customer.internet_service === 'Fiber optic') score += 0.12;
  if (customer.payment_method === 'Electronic check') score += 0.1;
  if (customer.tech_support === 'No') score += 0.1;
  if (customer.online_security === 'No') score += 0.08;
  if (Number(customer.tenure) < 12) score += 0.12;
  if (Number(customer.monthly_charges) > 85) score += 0.09;
  if (Number(customer.support_tickets) >= 4) score += 0.1;
  if (Number(customer.age) > 60) score += 0.03;

  const probability = Math.min(Math.max(score, 0.03), 0.94);
  const riskLevel = probability >= 0.66 ? 'High' : probability >= 0.38 ? 'Medium' : 'Low';
  const recommendation = riskLevel === 'High'
    ? 'Prioritize a retention call, offer a contract discount, and resolve open support issues within 48 hours.'
    : riskLevel === 'Medium'
      ? 'Send a targeted loyalty offer and monitor support interactions over the next billing cycle.'
      : 'Keep the customer in standard nurture campaigns and review again after the next invoice.';

  return {
    churn_probability: probability,
    risk_level: riskLevel,
    prediction: probability >= 0.5,
    confidence_score: Math.min(0.99, 0.72 + Math.abs(probability - 0.5) / 2),
    recommendation,
  };
};
