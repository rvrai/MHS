I have a project offline in .train/reference-projects 

It's a Hospital ERP Project With code Database and Resource in separate folders.
And I have a .resources/inspiration folder where there are 3 more projects like that.
We here denote Patient as customer only for internal purpose  in project customer  will be replaced as patient.

I want To recreate The project using MERN Technology but the recreation is to make the project a white label Product.

So I want new Project to have all the functionality of the Old Project and some addition of feature from .resources/inspiration projects. With 4 Panels whose code, resource and working should be separate but they must use same database to maintain same data and hierarchy. The 4 Panels Are
Note :  No one will have Access To Delete Record From Data base except Super Admin. For Others It will mark that entry as archived as will not be visible to anyone except Super Admin.

Super Admin Panel :  

- Super Admin Panel Will Be for me Which will create/add  Organisation(Hospital) That May Have Multiple Branch or Single One. An   Organisation will have one Owner Account that will manage and see the report, traffic, customer and all data of the Organisation.  
- The Super Admin Panel will also manage the Section or Features that are given to the Organisation Through a Organisation Rules Section.
- The Super Admin Will be Able to Manage All Organisation define There Package and cost for The Product(Organisation Panel).
- Super Admin Will be able to see all the staff, customer, report etc all data of Organisations registered.
- Super Admin Will be able to  Manage That Status Of Organisation as Lead(Demo Account), On-Boarded(In Production The Billing Will Take Place), And Archived (Deleted Accounts), Paused (Subscription On Pause)
- Business Logic For Subscription  will be That we will define Subscription Mode Monthly/Yearly/Life Time/Per User. The Rate or Charge Will Be defined by super admin and it may change in future. Which will be applied as per the Subscription Where
  -- Monthly The Payment Will Be Of Monthly Deduction 
  -- Yearly The Payment Will Be Of Yearly Deduction 
  -- Life Time Will Have One Payment For Life Time
  -- Per User will charge The amount when a customer is registered for a visit in the hospital.
 - Super Admin Will Be able to Log into Organisation With Owner Privilege From the Organisation List So that we can see the data or Test The Account
- Super Admin Will Be able to Log into Staff With That Staff Privilege From the Staff List So that we can see the data or Test The Account
- Super Admin Will Be able to Log into Customer Account With That Customer Privilege From the Customer List List So that we can see the data or Test The Account.
- In Staff, Organisation and Customer Listing Section Super Admin Can Filter and Search Them.
- Super Admin will be able to view all the entry(Staff, Customer, admin etc) as archived.
- Super Admin Will have ID/Password Base Login which is Managed By Firebase Remote Config.
- At The Time Of Organisation a salt  will be assigned to organisation for encryption.?
- Since Hospitals Have Different Type Of letter Head and Structure for orpiment, bill, Letter Head,  Prescription, Observation So Super Admin Will be able to design it using HTML,CSS,JS and Placing Objects For Data column's Which Will be used by Hospital.  

Admin Panel :  

- Admin and Owner Will have Same Panel And Will be able To see all the Features Allotted to them
- Owner and Admin Can  Add New Admin's and Staffs and Customer To There Organisation.
- Each Organisation will be separate unit and will have zero access or conflicts from Other Organisations.
- Owners can Add Hospital Branches And Each Branch Will also be a single unit in the Organisation and will have separate admins. 
- Admins Of Hospitals Will  have access the data of there staff, customer etc.
- Owner can set Policy For data sharing Between his/her Hospitals  that will allow Admins To see Other Hospital Data. There will be Read, Write, delete and Update permission For sharing So that Shared Data Can be Controlled permission.
- Admin and Owner will be Able to Define Roles/Designation To there Organisation which will define the access rules. There will be Read, Write, delete and Update access for each module and Sub Modules. These Roles Will be assigned to staff To give access to features, modules, sub modules.
- Admin Will see The Hospital Performance, report, analytics, revenue, per doubter earning, referrals and other key parameters.
- Owner will be able to Manage Organisation Profile, Hospital Profile under the Organisation and There Own Profile .
- Admins Will also Have Hierarchy where They will have There Repartees.  
- Hospital Admin will be Able To manage Hospital Profile And There Own Profile.
- Admin's Will be able to Manage There Profile.
- Admins Will be able to  Mark There Attendance, Leave, Pay Out, Download There Documents like Form 16 and Others, Apply For Reimbursement, View Approve, Upload Hospital Hospital Expenses.
- The  Repartees can View Approve There Descendants/ Juniors requests.  
- In Hierarchy  the Repartees can Also Manage Everything and Approve the request of Descendants/ Juniors and there Descendants/ Juniors and the tree below them.
- Admin Will have ID/Password Base Login
- Owner's and Hospital Admins Will be able to select the Layout provided by Super admin for There Organisation That will appears in Bill , orpiment, Letter Head etc. They can select different skeleton/Layout for each.

Staff Panel :

- When a Staff Login's it's panel it will be able see and Mange There Profile.
- Staff Will be able to Mark There Attendance, Leave, Pay Out, Download There Documents like Form 16 and Others, Apply For Reimbursement etc.
- Staff Will also Have Hierarchy where They will have There Repartees.
- Staff Will have ID/Password Base Login
- Staff Can Have Multiple Roles
- For Doctors when they will be able to se the Client history if available in there Organisation.
And On Re-visits it will show Old And New Observation With Changes marked in bold but  the old Data will no be visible in print preview unless Doctor Marks To add Old Data In Report/observation recite.
- Doctor Can Compare old and new and multiple reports of single customer. 

Note:  In staff There Will be HR team That will Manage Pay out , Complaints  and Other HRMS features which will be dedicated to HR team Only. For HRMS Please Search Web.

Data Privacy Rules :

Data That is needed for Search and Id's will only be in text form and will be indexed other that that all data will be Encrypted by Sha256 with the salt of the organisation.


Customer Panel : 

- This Panel will have all data Of the customer where he/ she can Manage There Profile.
- They Can Add Family SO that Everyone Can See Each Other Data.
- View And Download Reports, Bills, Prescription, And orpiment Letter.
- They can Refer People.
- They Can Book Appoints, Check Bills, Medicine, History and View Hospital Facility.
- Customer Will Have OTP base Login.


Extra Feature :

"Clinical Form and Lab Test Reports are different in every Hospital so This Feature  will a useful asset to  Hospitals."
(a) Clinical and   Lab Test Form And Reports
- The Super Admin and Admin/Owner/Hospital Admin Will Have a section to create Dynamic Forms For Clinical Observation For Different Cases. eg  Fever  only requires BP, Temperature and Weight.
-  Super Admin Designed Clinical Dynamic Forms will be visible in every Organisation.
-  Admin/Owner/Hospital Admin designed Dynamic Forms will be visible in only there Organisation Or hospital as per there access.
- While Designing Form Field's can have mathematical logics and  range set.
-  Field's Can Have Relation With Other Field's and may contain Math Logic For Generation or validation.
- Field's  can have Restriction and Data Type Set.
- Field's can have age and gender base Range sets and calculation's.
- Field's will have Label as to show in Report.
- Field's can have units.
- Units may have appearance as Super cases Sub case Symbols added or self be in such shape so option to do so should be also in field.
- Out Of Range Field's will appear bold both Value and Label When Filling Data and when report is printed.
- Field's will have note section to so that note for all 3 cases Above Range, Below Range and in Range What note To show and How to show will be set.
- There Will Be Note section where always appear note can be added.
- All Notes Will appear at the last of that report section
- When Form Is created It will be available to be filed when filled it can be saved then printed. Save  and Save & Print Both Option Will be available after filling Form.
- On Print The Report Will Be Generated in PDF and Opened to print and header will be Organisation current Lab Report Header/ Clinical Report Header then The Report Data.
 
Agent Role ->	Primary Responsibilities

Architect Agent -> 	Analyzes project requirements to design system architecture, choose technology stacks, and map out data structures.

Coder/Developer Agent ->	Generates functional code based on specifications, implements features, and refactors existing codebases.

Reviewer/QA Agent ->	Scans code for bugs, security vulnerabilities, and adherence to style guides; suggests improvements or fixes.

Testing Agent -> Autonomously writes, executes, and monitors unit tests, integration tests, and end-to-end system tests.

Documentation Agent -> Extracts technical details from code and architecture to automatically generate API documentation, README files, and project wikis.

Operations/DevOps Agent ->	Manages CI/CD pipelines, handles deployment to cloud environments, monitors system logs, and triggers automated rollbacks if errors occur.

Research/Analysis Agent ->	Scours technical documentation, APIs, and forums to solve complex technical blockers or provide insights on new library integrations.

and Feature will sub Agents

Agent Role ->	Primary Responsibilities

Architect Agent -> 	Analyzes project requirements to design system architecture, choose technology stacks, and map out data structures.

Coder/Developer Agent ->	Generates functional code based on specifications, implements features, and refactors existing codebases.

Reviewer/QA Agent ->	Scans code for bugs, security vulnerabilities, and adherence to style guides; suggests improvements or fixes.

Testing Agent -> Autonomously writes, executes, and monitors unit tests, integration tests, and end-to-end system tests.

Documentation Agent -> Extracts technical details from code and architecture to automatically generate API documentation, README files, and project wikis.

Operations/DevOps Agent ->	Manages CI/CD pipelines, handles deployment to cloud environments, monitors system logs, and triggers automated rollbacks if errors occur.

Research/Analysis Agent ->	Scours technical documentation, APIs, and forums to solve complex technical blockers or provide insights on new library integrations.


# Coding Standards

- Use Atomic Structure
- Use MVVM Pattern
- Prefer functional components
- Avoid inline styles
- Use reusable hooks
- Use async/await
- Keep components under 300 lines
- Prefer composition over prop drilling
- Use clean folder structure


# AI SYSTEM RULES

ALWAYS follow these design rules.
NEVER generate light themes unless explicitly requested.
Maintain visual consistency across all pages.
Prefer reusable components.
Prefer smooth motion and glassmorphism.

# Workflow Rules

- Write meaningful commit messages
- Create reusable branches
- Keep PRs small
- Document major changes
- Avoid breaking APIs
- Maintain backward compatibility




