const planService = require('../../services/planService');

const createPlan = async (req, res) => {
  try {
    const plan = await planService.createInsurancePlan(req.body);
    res.status(201).json({ success: true, data: plan });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create plan' });
  }
};

const getPlans = async (req, res) => {
  try {
    const plans = await planService.fetchInsurancePlans();
    res.json({ success: true, data: plans });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch plans' });
  }
};

module.exports = { createPlan, getPlans };
