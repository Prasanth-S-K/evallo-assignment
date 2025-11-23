const express = require("express");
const router = express.Router();

// Get all teams
router.get("/", async (req, res) => {
  try {
    const models = req.app.get("models");
    const { Team, Organisation, Employee } = models;

    const teams = await Team.findAll({
      where: { organisation_id: req.organisation_id },
      include: [
        { model: Organisation, attributes: ["id", "name"] },
        {
          model: Employee,
          through: { attributes: [] },
          attributes: ["id", "first_name", "last_name", "email"],
        },
      ],
      order: [["created_at", "DESC"]],
    });

    res.json({ success: true, data: teams });
  } catch (error) {
    console.error("Get teams error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch teams" });
  }
});

// Get single team
router.get("/:id", async (req, res) => {
  try {
    const models = req.app.get("models");
    const { Team, Organisation, Employee } = models;

    const team = await Team.findOne({
      where: { id: req.params.id, organisation_id: req.organisation_id },
      include: [
        { model: Organisation, attributes: ["id", "name"] },
        {
          model: Employee,
          through: { attributes: [] },
          attributes: ["id", "first_name", "last_name", "email"],
        },
      ],
    });

    if (!team) {
      return res.status(404).json({ success: false, error: "Team not found" });
    }

    res.json({ success: true, data: team });
  } catch (error) {
    console.error("Get team error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch team" });
  }
});

// Create team
router.post("/", async (req, res) => {
  try {
    const models = req.app.get("models");
    const { Team, Log } = models;

    const { name, description } = req.body;

    if (!name) {
      return res
        .status(400)
        .json({ success: false, error: "Team name is required" });
    }

    const team = await Team.create({
      organisation_id: req.organisation_id,
      name,
      description,
      created_at: new Date(),
    });

    await Log.create({
      organisation_id: req.organisation_id,
      user_id: req.user.id,
      action: "TEAM_CREATED",
      meta: JSON.stringify({ team_id: team.id, team_name: name }),
      timestamp: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Team created successfully",
      data: team,
    });
  } catch (error) {
    console.error("Create team error:", error);
    res.status(500).json({ success: false, error: "Failed to create team" });
  }
});

// Update team
router.put("/:id", async (req, res) => {
  try {
    const models = req.app.get("models");
    const { Team, Log } = models;

    const { name, description } = req.body;

    const team = await Team.findOne({
      where: { id: req.params.id, organisation_id: req.organisation_id },
    });

    if (!team) {
      return res.status(404).json({ success: false, error: "Team not found" });
    }

    await team.update({
      name: name || team.name,
      description: description !== undefined ? description : team.description,
    });

    await Log.create({
      organisation_id: req.organisation_id,
      user_id: req.user.id,
      action: "TEAM_UPDATED",
      meta: JSON.stringify({
        team_id: team.id,
        updates: { name, description },
      }),
      timestamp: new Date(),
    });

    res.json({
      success: true,
      message: "Team updated successfully",
      data: team,
    });
  } catch (error) {
    console.error("Update team error:", error);
    res.status(500).json({ success: false, error: "Failed to update team" });
  }
});

// Delete team
router.delete("/:id", async (req, res) => {
  try {
    const models = req.app.get("models");
    const { Team, Log } = models;

    const team = await Team.findOne({
      where: { id: req.params.id, organisation_id: req.organisation_id },
    });

    if (!team) {
      return res.status(404).json({ success: false, error: "Team not found" });
    }

    await Log.create({
      organisation_id: req.organisation_id,
      user_id: req.user.id,
      action: "TEAM_DELETED",
      meta: JSON.stringify({ team_id: team.id, team_name: team.name }),
      timestamp: new Date(),
    });

    await team.destroy();

    res.json({ success: true, message: "Team deleted successfully" });
  } catch (error) {
    console.error("Delete team error:", error);
    res.status(500).json({ success: false, error: "Failed to delete team" });
  }
});

// Assign employees to team
router.post("/:teamId/assign", async (req, res) => {
  try {
    const models = req.app.get("models");
    const { Team, Employee, EmployeeTeam, Log } = models;

    const { employeeId, employeeIds } = req.body;
    const teamId = req.params.teamId;

    const team = await Team.findOne({
      where: { id: teamId, organisation_id: req.organisation_id },
    });

    if (!team) {
      return res.status(404).json({ success: false, error: "Team not found" });
    }

    const assignList = employeeIds || (employeeId ? [employeeId] : []);

    if (!assignList.length) {
      return res
        .status(400)
        .json({ success: false, error: "No employee IDs provided" });
    }

    const employees = await Employee.findAll({
      where: { id: assignList, organisation_id: req.organisation_id },
    });

    if (employees.length !== assignList.length) {
      return res.status(404).json({
        success: false,
        error: "One or more employees not found",
      });
    }

    await Promise.all(
      assignList.map((id) =>
        EmployeeTeam.findOrCreate({
          where: { employee_id: id, team_id: teamId },
          defaults: { assigned_at: new Date() },
        })
      )
    );

    await Log.create({
      organisation_id: req.organisation_id,
      user_id: req.user.id,
      action: "EMPLOYEES_ASSIGNED_TO_TEAM",
      meta: JSON.stringify({ team_id: teamId, employee_ids: assignList }),
      timestamp: new Date(),
    });

    res.json({
      success: true,
      message: `Assigned ${assignList.length} employee(s) to team`,
      data: employees.map((e) => ({
        id: e.id,
        name: `${e.first_name} ${e.last_name}`,
      })),
    });
  } catch (error) {
    console.error("Assign employee error:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to assign employees" });
  }
});

// Unassign employee from team
router.delete("/:teamId/unassign", async (req, res) => {
  try {
    const models = req.app.get("models");
    const { Team, Employee, EmployeeTeam, Log } = models;

    const { employeeId } = req.body;
    const teamId = req.params.teamId;

    const team = await Team.findOne({
      where: { id: teamId, organisation_id: req.organisation_id },
    });

    if (!team) {
      return res.status(404).json({ success: false, error: "Team not found" });
    }

    const employee = await Employee.findOne({
      where: { id: employeeId, organisation_id: req.organisation_id },
    });

    if (!employee) {
      return res
        .status(404)
        .json({ success: false, error: "Employee not found" });
    }

    const deleted = await EmployeeTeam.destroy({
      where: { employee_id: employeeId, team_id: teamId },
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: "Employee is not assigned to this team",
      });
    }

    await Log.create({
      organisation_id: req.organisation_id,
      user_id: req.user.id,
      action: "EMPLOYEE_UNASSIGNED_FROM_TEAM",
      meta: JSON.stringify({ team_id: teamId, employee_id: employeeId }),
      timestamp: new Date(),
    });

    res.json({ success: true, message: "Employee unassigned successfully" });
  } catch (error) {
    console.error("Unassign employee error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to unassign employee",
    });
  }
});

module.exports = router;
