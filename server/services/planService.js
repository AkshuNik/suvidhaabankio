const planModel = require('../models/planModel');

const createInsurancePlan = async (data) => await planModel.createPlan(data);
const fetchInsurancePlans = async () => await planModel.getAllPlans();

module.exports = { createInsurancePlan, fetchInsurancePlans };
