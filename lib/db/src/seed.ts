import { eq } from "drizzle-orm";
import { db, pool } from "./index";
import { companiesTable, studentsTable, opportunitiesTable, applicationsTable } from "./schema";

async function seed() {
  console.log("Seeding database...");

  const existingCompanies = await db.select().from(companiesTable).limit(1);
  if (existingCompanies.length > 0) {
    console.log("Database already seeded — skipping.");
    await pool.end();
    return;
  }

  const companies = await db.insert(companiesTable).values([
    { name: "Google", industry: "Technology", website: "https://google.com", location: "Bangalore, India", hrContactName: "Priya Sharma", hrContactEmail: "priya.sharma@google.com" },
    { name: "Infosys", industry: "IT Services", website: "https://infosys.com", location: "Pune, India", hrContactName: "Rahul Mehta", hrContactEmail: "rahul.mehta@infosys.com" },
    { name: "Amazon", industry: "E-Commerce / Cloud", website: "https://amazon.com", location: "Hyderabad, India", hrContactName: "Anjali Singh", hrContactEmail: "anjali.singh@amazon.com" },
    { name: "Wipro", industry: "IT Services", website: "https://wipro.com", location: "Chennai, India", hrContactName: "Deepak Nair", hrContactEmail: "deepak.nair@wipro.com" },
    { name: "Flipkart", industry: "E-Commerce", website: "https://flipkart.com", location: "Bangalore, India", hrContactName: "Sneha Patel", hrContactEmail: "sneha.patel@flipkart.com" },
    { name: "TCS", industry: "IT Services", website: "https://tcs.com", location: "Mumbai, India", hrContactName: "Vikram Iyer", hrContactEmail: "vikram.iyer@tcs.com" },
  ]).returning();

  const [google, infosys, amazon, wipro, flipkart, tcs] = companies;

  const students = await db.insert(studentsTable).values([
    { name: "Arjun Verma", email: "arjun.verma@college.edu", phone: "9876543210", degree: "B.Tech", department: "Computer Science", graduationYear: 2025, cgpa: "8.7", resumeLink: "https://drive.google.com/arjun", placementStatus: "placed" },
    { name: "Priya Nair", email: "priya.nair@college.edu", phone: "9876543211", degree: "B.Tech", department: "Information Technology", graduationYear: 2025, cgpa: "9.1", resumeLink: "https://drive.google.com/priya", placementStatus: "placed" },
    { name: "Rahul Gupta", email: "rahul.gupta@college.edu", phone: "9876543212", degree: "B.Tech", department: "Computer Science", graduationYear: 2025, cgpa: "7.8", resumeLink: "https://drive.google.com/rahul", placementStatus: "in_progress" },
    { name: "Sneha Patel", email: "sneha.patel@college.edu", phone: "9876543213", degree: "B.Tech", department: "Electronics", graduationYear: 2025, cgpa: "8.2", resumeLink: "https://drive.google.com/sneha", placementStatus: "unplaced" },
    { name: "Vikram Singh", email: "vikram.singh@college.edu", phone: "9876543214", degree: "B.Tech", department: "Computer Science", graduationYear: 2026, cgpa: "8.5", resumeLink: "https://drive.google.com/vikram", placementStatus: "in_progress" },
    { name: "Anjali Mehta", email: "anjali.mehta@college.edu", phone: "9876543215", degree: "B.Tech", department: "Information Technology", graduationYear: 2025, cgpa: "9.3", resumeLink: "https://drive.google.com/anjali", placementStatus: "placed" },
    { name: "Rohan Kumar", email: "rohan.kumar@college.edu", phone: "9876543216", degree: "B.Tech", department: "Mechanical Engineering", graduationYear: 2025, cgpa: "7.2", placementStatus: "unplaced" },
    { name: "Deepika Sharma", email: "deepika.sharma@college.edu", phone: "9876543217", degree: "B.Tech", department: "Computer Science", graduationYear: 2026, cgpa: "8.9", resumeLink: "https://drive.google.com/deepika", placementStatus: "unplaced" },
    { name: "Aakash Jain", email: "aakash.jain@college.edu", phone: "9876543218", degree: "B.Tech", department: "Information Technology", graduationYear: 2025, cgpa: "7.6", placementStatus: "in_progress" },
    { name: "Kavya Reddy", email: "kavya.reddy@college.edu", phone: "9876543219", degree: "B.Tech", department: "Computer Science", graduationYear: 2025, cgpa: "9.0", resumeLink: "https://drive.google.com/kavya", placementStatus: "placed" },
    { name: "Suresh Pillai", email: "suresh.pillai@college.edu", phone: "9876543220", degree: "B.Tech", department: "Electronics", graduationYear: 2026, cgpa: "7.4", placementStatus: "unplaced" },
    { name: "Meera Iyer", email: "meera.iyer@college.edu", phone: "9876543221", degree: "B.Tech", department: "Information Technology", graduationYear: 2025, cgpa: "8.6", resumeLink: "https://drive.google.com/meera", placementStatus: "placed" },
  ]).returning();

  const [arjun, priya, rahul, sneha, vikram, anjali, rohan, deepika, aakash, kavya, suresh, meera] = students;

  const opportunities = await db.insert(opportunitiesTable).values([
    { companyId: google.id, roleTitle: "Software Engineer Intern", type: "internship", package: "₹80,000/month", location: "Bangalore", applicationDeadline: "2025-06-30", eligibilityCriteria: "CGPA >= 8.0, CS/IT branch", description: "Work with Google engineering teams on real products." },
    { companyId: google.id, roleTitle: "Software Engineer (Full Time)", type: "full_time", package: "₹30 LPA", location: "Hyderabad", applicationDeadline: "2025-07-15", eligibilityCriteria: "CGPA >= 8.5, CS/IT branch", description: "Full-time role on core Google products." },
    { companyId: infosys.id, roleTitle: "Systems Engineer", type: "full_time", package: "₹6.5 LPA", location: "Pune", applicationDeadline: "2025-06-15", eligibilityCriteria: "CGPA >= 7.0, All branches", description: "Join Infosys as a systems engineer." },
    { companyId: infosys.id, roleTitle: "Intern - Digital Transformation", type: "internship", package: "₹15,000/month", location: "Bangalore", applicationDeadline: "2025-05-31", eligibilityCriteria: "CGPA >= 7.5", description: "Assist in digital transformation projects." },
    { companyId: amazon.id, roleTitle: "SDE Intern", type: "internship", package: "₹1,00,000/month", location: "Hyderabad", applicationDeadline: "2025-06-01", eligibilityCriteria: "CGPA >= 8.0, CS/IT branch", description: "Amazon SDE internship program." },
    { companyId: amazon.id, roleTitle: "Cloud Support Engineer", type: "full_time", package: "₹12 LPA", location: "Mumbai", applicationDeadline: "2025-07-01", eligibilityCriteria: "CGPA >= 7.5", description: "Support AWS customers as a cloud engineer." },
    { companyId: wipro.id, roleTitle: "Project Engineer", type: "full_time", package: "₹6 LPA", location: "Chennai", applicationDeadline: "2025-06-20", eligibilityCriteria: "CGPA >= 7.0, All branches", description: "Work on enterprise software projects." },
    { companyId: flipkart.id, roleTitle: "Product Management Intern", type: "internship", package: "₹50,000/month", location: "Bangalore", applicationDeadline: "2025-05-25", eligibilityCriteria: "CGPA >= 8.0", description: "Intern with Flipkart product team." },
    { companyId: tcs.id, roleTitle: "Assistant System Engineer", type: "full_time", package: "₹7 LPA", location: "Multiple Locations", applicationDeadline: "2025-06-30", eligibilityCriteria: "CGPA >= 6.0, All branches", description: "TCS mass hiring for fresh graduates." },
  ]).returning();

  const [googleIntern, googleFT, infosysFT, infosysIntern, amazonIntern, amazonCloud, wiproFT, flipkartIntern, tcsFT] = opportunities;

  await db.insert(applicationsTable).values([
    { studentId: arjun.id, opportunityId: googleFT.id, status: "selected", notes: "Excellent performance in all rounds. Offer letter sent." },
    { studentId: priya.id, opportunityId: googleIntern.id, status: "selected", notes: "Outstanding candidate. Internship confirmed." },
    { studentId: rahul.id, opportunityId: infosysFT.id, status: "shortlisted", notes: "Cleared aptitude test. Waiting for technical round." },
    { studentId: sneha.id, opportunityId: tcsFT.id, status: "applied", notes: "Application submitted. Awaiting response." },
    { studentId: vikram.id, opportunityId: amazonIntern.id, status: "interviewed", notes: "Two rounds completed. Awaiting final decision." },
    { studentId: anjali.id, opportunityId: googleFT.id, status: "selected", notes: "Google SWE offer accepted. ₹30 LPA package." },
    { studentId: rohan.id, opportunityId: wiproFT.id, status: "applied", notes: "Applied for Wipro Project Engineer role." },
    { studentId: deepika.id, opportunityId: infosysIntern.id, status: "shortlisted", notes: "Cleared resume round for Infosys intern." },
    { studentId: aakash.id, opportunityId: infosysFT.id, status: "interviewed", notes: "Technical interview done. HR round pending." },
    { studentId: kavya.id, opportunityId: amazonCloud.id, status: "selected", notes: "Amazon Cloud Engineer offer accepted." },
    { studentId: arjun.id, opportunityId: amazonIntern.id, status: "rejected", notes: "Did not clear system design round." },
    { studentId: rahul.id, opportunityId: wiproFT.id, status: "applied", notes: "Applied as backup option." },
    { studentId: vikram.id, opportunityId: flipkartIntern.id, status: "shortlisted", notes: "Flipkart PM intern shortlist." },
    { studentId: anjali.id, opportunityId: googleIntern.id, status: "shortlisted", notes: "Google intern application shortlisted." },
    { studentId: aakash.id, opportunityId: tcsFT.id, status: "interviewed", notes: "TCS interview cleared. Offer expected." },
    { studentId: kavya.id, opportunityId: googleFT.id, status: "applied", notes: "Applied for Google full-time as well." },
    { studentId: meera.id, opportunityId: infosysFT.id, status: "selected", notes: "Infosys Systems Engineer offer letter received." },
  ]);

  console.log(`Seeded: ${companies.length} companies, ${students.length} students, ${opportunities.length} opportunities, 17 applications.`);
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
