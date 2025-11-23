const express = require("express");
const { createLog } = require("../utils/logger");
const router = express.Router();

// Get all employees for the organisation

router.get("/", async (req, res) => {
  try {
    const models = req.app.get("models");
    const { Employee, Organisation, Team } = models;

    const employees = await Employee.findAll({
      where: { organisation_id: req.organisation_id },
      include: [
        { model: Organisation, attributes: ["id", "name"] },
        {
          model: Team,
          through: { attributes: [] },
          attributes: ["id", "name", "description"],
        },
      ],
      order: [["created_at", "DESC"]],
    });

    res.json({ success: true, data: employees });
  } catch (error) {
    console.error("Get employees error:", error.message);
    res
      .status(500)
      .json({ success: false, error: "Failed to fetch employees" });
  }
});

// Get a single employee

router.get("/:id", async (req, res) => {
  try {
    const models = req.app.get("models");
    const { Employee, Organisation, Team } = models;

    const employee = await Employee.findOne({
      where: { id: req.params.id, organisation_id: req.organisation_id },
      include: [
        { model: Organisation, attributes: ["id", "name"] },
        {
          model: Team,
          through: { attributes: [] },
          attributes: ["id", "name", "description"],
        },
      ],
    });

    if (!employee) {
      return res
        .status(404)
        .json({ success: false, error: "Employee not found" });
    }

    res.json({ success: true, data: employee });
  } catch (error) {
    console.error("Get employee error:", error.message);
    res.status(500).json({ success: false, error: "Failed to fetch employee" });
  }
});

// Create employee

router.post("/", async (req, res) => {
  try {
    const models = req.app.get("models");
    const { Employee } = models;

    const { first_name, last_name, email, phone } = req.body;

    if (!first_name || !last_name) {
      return res.status(400).json({
        success: false,
        error: "First name and last name are required",
      });
    }

    const employee = await Employee.create({
      organisation_id: req.organisation_id,
      first_name,
      last_name,
      email,
      phone,
      created_at: new Date(),
    });

    await createLog(models, {
      organisation_id: req.organisation_id,
      user_id: req.user.id,
      action: "EMPLOYEE_CREATED",
      meta: {
        employee_id: employee.id,
        employee_name: `${first_name} ${last_name}`,
      },
    });

    res.status(201).json({
      success: true,
      message: "Employee created successfully",
      data: employee,
    });
  } catch (error) {
    console.error("Create employee error:", error.message);
    res
      .status(500)
      .json({ success: false, error: "Failed to create employee" });
  }
});

// Update employee

router.put("/:id", async (req, res) => {
  try {
    const models = req.app.get("models");
    const { Employee } = models;

    const { first_name, last_name, email, phone } = req.body;

    const employee = await Employee.findOne({
      where: { id: req.params.id, organisation_id: req.organisation_id },
    });

    if (!employee) {
      return res
        .status(404)
        .json({ success: false, error: "Employee not found" });
    }
    await employee.update({
      first_name: first_name ?? employee.first_name,
      last_name: last_name ?? employee.last_name,
      email: email ?? employee.email,
      phone: phone ?? employee.phone,
    });

    await createLog(models, {
      organisation_id: req.organisation_id,
      user_id: req.user.id,
      action: "EMPLOYEE_UPDATED",
      meta: {
        employee_id: employee.id,
        updates: { first_name, last_name, email, phone },
      },
    });

    res.json({
      success: true,
      message: "Employee updated successfully",
      data: employee,
    });
  } catch (error) {
    console.error("Update employee error:", error.message);
    res
      .status(500)
      .json({ success: false, error: "Failed to update employee" });
  }
});

// Delete employee

router.delete("/:id", async (req, res) => {
  try {
    const models = req.app.get("models");
    const { Employee } = models;

    const employee = await Employee.findOne({
      where: { id: req.params.id, organisation_id: req.organisation_id },
    });

    if (!employee) {
      return res
        .status(404)
        .json({ success: false, error: "Employee not found" });
    }

    await createLog(models, {
      organisation_id: req.organisation_id,
      user_id: req.user.id,
      action: "EMPLOYEE_DELETED",
      meta: {
        employee_id: employee.id,
        employee_name: `${employee.first_name} ${employee.last_name}`,
      },
    });

    await employee.destroy();

    res.json({
      success: true,
      message: "Employee deleted successfully",
    });
  } catch (error) {
    console.error("Delete employee error:", error.message);
    res
      .status(500)
      .json({ success: false, error: "Failed to delete employee" });
  }
});

module.exports = router;
