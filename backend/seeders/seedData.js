const bcrypt = require("bcrypt");

const createSeedData = async (models) => {
  const { Organisation, User, Employee, Team, EmployeeTeam, Log } = models;

  try {
    console.log(
      "\\---------------Checking for existing seed data.---------------//"
    );

    // Check if seed already exists
    const existingOrg = await Organisation.findOne({
      where: { name: "Evallo Tutoring" },
    });

    if (existingOrg) {
      console.log(
        "\\---------------Seed already exists — skipping creation---------------//"
      );
      return;
    }

    console.log(
      "\\---------------Creating initial seed data.---------------//"
    );
    const now = new Date();

    // Create Organisation
    const organisation = await Organisation.create({
      name: "Evallo Tutoring",
      created_at: now,
    });
    console.log("\\---------------Organisation created---------------//");

    // Create Admin User
    const hashedPassword = await bcrypt.hash("admin123", 10);

    const adminUser = await User.create({
      organisation_id: organisation.id,
      email: "admin@evallo.com",
      password_hash: hashedPassword,
      name: "System Administrator",
      created_at: now,
    });
    console.log("\\---------------Admin user created---------------//");

    // Create Employees
    const employeesData = [
      {
        organisation_id: organisation.id,
        first_name: "John",
        last_name: "Doe",
        email: "john.doe@evallo.com",
        phone: "+1234567890",
        created_at: now,
      },
      {
        organisation_id: organisation.id,
        first_name: "Jane",
        last_name: "Smith",
        email: "jane.smith@evallo.com",
        phone: "+1234567891",
        created_at: now,
      },
      {
        organisation_id: organisation.id,
        first_name: "Mike",
        last_name: "Johnson",
        email: "mike.johnson@evallo.com",
        phone: "+1234567892",
        created_at: now,
      },
    ];

    const employees = await Employee.bulkCreate(employeesData);
    console.log("\\---------------Employees created---------------//");

    // Create Teams
    const teamsData = [
      {
        organisation_id: organisation.id,
        name: "Math Tutors",
        description: "Mathematics tutoring team",
        created_at: now,
      },
      {
        organisation_id: organisation.id,
        name: "Science Tutors",
        description: "Science and research team",
        created_at: now,
      },
      {
        organisation_id: organisation.id,
        name: "Administration",
        description: "Administrative staff",
        created_at: now,
      },
    ];

    const teams = await Team.bulkCreate(teamsData);
    console.log("\\---------------Teams created---------------//");

    // Employee-Team Assignments
    const assignments = [
      { employee: 0, team: 0 },
      { employee: 0, team: 2 },
      { employee: 1, team: 1 },
      { employee: 2, team: 0 },
      { employee: 2, team: 1 },
    ];

    await EmployeeTeam.bulkCreate(
      assignments.map((a) => ({
        employee_id: employees[a.employee].id,
        team_id: teams[a.team].id,
        assigned_at: now,
      }))
    );
    console.log(
      "\\---------------Employee-Team assignments created---------------//"
    );

    // Logs
    await Log.bulkCreate([
      {
        organisation_id: organisation.id,
        user_id: adminUser.id,
        action: "USER_LOGIN",
        meta: { email: "admin@evallo.com", ip: "127.0.0.1" },
        timestamp: now,
      },
      {
        organisation_id: organisation.id,
        user_id: adminUser.id,
        action: "ORGANISATION_CREATED",
        meta: { organisation_name: "Evallo Tutoring" },
        timestamp: now,
      },
    ]);
    console.log("\\---------------Log entries created---------------//");

    console.log("Seed data created successfully!");
    console.log("Admin login → admin@evallo.com / admin123");
  } catch (error) {
    console.error("Seed data creation failed:", error);
    throw error;
  }
};

module.exports = { createSeedData };
