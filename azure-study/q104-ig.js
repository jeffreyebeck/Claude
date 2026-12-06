// AZ-104 bank, part 2: Identities and governance (original questions).
window.STUDY.tracks.az104.questions.push(
  { id: "104-IG-11", d: 0,
    s: "You are piloting self-service password reset. Only members of the group SSPR-Pilot should be able to reset their own passwords for now. Everyone else must keep calling the help desk.",
    ask: "How do you configure self-service password reset?",
    o: [
      ["Set it to All", "Every user in the tenant would be able to reset, which is not a pilot."],
      ["Set it to Selected and choose SSPR-Pilot", "Correct. Selected limits the feature to members of one chosen group."],
      ["Set it to None and give pilot users the Password Administrator role", "That role lets them reset other people's passwords, which is far more than intended."],
      ["Create a Conditional Access policy for SSPR-Pilot", "Conditional Access controls sign-in conditions. It does not turn on password reset."]
    ], a: [1],
    tip: "SSPR has three states: None, Selected (one group), All." },
  { id: "104-IG-12", d: 0,
    s: "Your users are synchronized from on-premises Active Directory. A user resets their password through self-service in the cloud. They can sign in to Microsoft 365, but their office PC still wants the old password.",
    ask: "What is missing?",
    o: [
      ["Password writeback in Microsoft Entra Connect", "Correct. Writeback sends the new password from the cloud back to on-premises Active Directory."],
      ["A dynamic group for synchronized users", "Group membership has nothing to do with where the password is stored."],
      ["A second domain controller", "Replication between domain controllers is not the gap. The cloud change never reached on-premises at all."],
      ["An Azure RBAC role for the user", "RBAC governs Azure resources, not directory passwords."]
    ], a: [0],
    tip: "Hybrid identity plus cloud password reset needs password writeback." },
  { id: "104-IG-13", d: 0,
    s: "HR sends a spreadsheet with 180 new starters. You need to create their accounts in Microsoft Entra ID today, using the portal, without a script.",
    ask: "What do you use?",
    o: [
      ["Bulk create, by uploading a CSV file based on the portal's template", "Correct. The Users blade offers bulk create, invite and delete operations from a CSV template."],
      ["A dynamic group rule", "Dynamic groups add existing users to groups. They do not create accounts."],
      ["An access review", "Access reviews check whether existing access is still needed."],
      ["An Azure Policy assignment", "Policy governs Azure resources, not user accounts."]
    ], a: [0],
    tip: "Many users at once in the portal = bulk operations with a CSV." },
  { id: "104-IG-14", d: 0,
    s: "An administrator deleted a user account by mistake 12 days ago. The user's group memberships and licenses need to come back exactly as they were.",
    ask: "What do you do?",
    o: [
      ["Create a new account with the same sign-in name", "A new account has a new object ID, so memberships and role assignments would not return."],
      ["Restore the user from Deleted users", "Correct. Deleted users are kept for 30 days and can be restored with their properties and memberships."],
      ["Open a support request, because deletion is permanent", "Deletion is soft for 30 days. No support request is needed."],
      ["Restore the tenant from Azure Backup", "Azure Backup does not back up or restore directory objects."]
    ], a: [1],
    tip: "Deleted users and Microsoft 365 groups are recoverable for 30 days." },
  { id: "104-IG-15", d: 0,
    s: "Licenses are assigned through a group. For most members it works, but a handful show a licensing error and have no license.",
    ask: "Which user property is the most likely cause?",
    o: [
      ["Usage location is not set", "Correct. A license cannot be assigned to a user without a usage location, because service availability varies by country."],
      ["Job title is empty", "Job title is not used by licensing."],
      ["The user has no manager", "The manager attribute does not affect licensing."],
      ["The user is a member of more than one group", "Users can receive licenses from several groups."]
    ], a: [0],
    tip: "Group-based licensing errors: check usage location first, then available license count." },
  { id: "104-IG-16", d: 0,
    s: "Security finds that ordinary employees have been inviting external guests into the tenant. From now on only administrators and users with the Guest Inviter role may invite guests.",
    ask: "Where do you change this?",
    o: [
      ["External collaboration settings, under guest invite settings", "Correct. This tenant-wide setting controls who is allowed to invite guest users."],
      ["An Azure Policy assignment at the root management group", "Azure Policy does not control directory invitations."],
      ["A resource lock on the tenant", "Locks apply to Azure resources only."],
      ["The Azure RBAC role assignments of each subscription", "Inviting guests is a directory permission, not an Azure resource permission."]
    ], a: [0],
    tip: "Who can invite guests is a tenant setting in External Identities." },
  { id: "104-IG-17", d: 0,
    s: "You write a custom role that lets operators start and restart virtual machines but not delete them. The role must be available for assignment in two specific subscriptions only.",
    ask: "Which property of the role definition controls where it can be assigned?",
    o: [
      ["Actions", "Actions lists the permitted control plane operations."],
      ["NotActions", "NotActions subtracts operations from Actions."],
      ["AssignableScopes", "Correct. It lists the management groups, subscriptions or resource groups where the role may be assigned."],
      ["DataActions", "DataActions lists permitted data plane operations, such as reading blobs."]
    ], a: [2],
    tip: "Custom role JSON: Actions, NotActions, DataActions, NotDataActions, AssignableScopes." },
  { id: "104-IG-18", d: 0,
    s: "A user holds two roles on the same resource group. A custom role lists Microsoft.Compute/* in Actions and the VM delete operation in NotActions. The second role is Contributor.",
    ask: "Can the user delete a virtual machine in that resource group?",
    o: [
      ["No, NotActions always wins", "NotActions is not a deny. It only removes the operation from what that one role grants."],
      ["Yes, because Contributor grants the delete and role permissions add up", "Correct. Effective permissions are the union of all assignments. Another role can grant what NotActions left out."],
      ["No, custom roles override built-in roles", "There is no precedence between custom and built-in roles."],
      ["Only if the user is also a subscription Owner", "Contributor on the resource group is already enough."]
    ], a: [1],
    tip: "RBAC is additive. NotActions is a subtraction inside one role, not a deny." },
  { id: "104-IG-19", d: 0,
    s: "Priya has Reader on the subscription and Contributor on the resource group rg-web inside it.",
    ask: "What can Priya do?",
    o: [
      ["Read everything, and change nothing, because the subscription assignment takes priority", "Higher scopes do not override lower ones. Assignments combine."],
      ["Manage resources in rg-web and read everything else in the subscription", "Correct. Reader is inherited everywhere, and Contributor adds management rights within rg-web."],
      ["Manage every resource in the subscription", "Contributor was only granted on one resource group."],
      ["Nothing, because the two assignments conflict", "Role assignments never cancel each other."]
    ], a: [1],
    tip: "Assignments inherit downward and add together." },
  { id: "104-IG-20", d: 0,
    s: "A production database was deleted yesterday afternoon. Your manager wants to know which account did it.",
    ask: "Where do you look?",
    o: [
      ["The activity log of the subscription", "Correct. It records control plane operations, including who started them and when, for 90 days."],
      ["Azure Advisor", "Advisor gives recommendations. It keeps no audit trail."],
      ["Metrics explorer", "Metrics are numeric performance data with no caller identity."],
      ["Cost analysis", "It shows spending, not who performed an operation."]
    ], a: [0],
    tip: "Who did what to a resource = activity log." },
  { id: "104-IG-21", d: 0,
    s: "A resource group has a CanNotDelete lock. An Owner of the subscription tries to delete a virtual machine in that group and gets an error. The deletion is approved.",
    ask: "What must happen first?",
    o: [
      ["The Owner must be granted the Contributor role too", "Owner already includes every management permission."],
      ["The lock must be removed", "Correct. Locks are inherited by resources in the group and apply to every role. Owners and User Access Administrators can remove them."],
      ["The VM must be moved to another subscription", "Moving a locked resource is also blocked."],
      ["Nothing. Owners bypass locks after a second attempt", "No role bypasses a lock."]
    ], a: [1],
    tip: "A lock on a resource group covers every resource in it, including ones created later." },
  { id: "104-IG-22", d: 0,
    s: "A virtual machine in East US sits in the resource group rg-old. You move it to rg-new, which was created with the location West US.",
    ask: "Where does the virtual machine run after the move?",
    o: [
      ["West US, because resources take the location of their resource group", "A resource group's location only says where its metadata is stored."],
      ["East US", "Correct. Moving between resource groups changes the resource ID, not the region."],
      ["In both regions until the next restart", "A VM exists in exactly one region."],
      ["Nowhere. The move deletes and recreates the VM", "A move keeps the resource running. Only its ID changes."]
    ], a: [1],
    tip: "Move = new resource ID, same region. Changing region is a different operation." },
  { id: "104-IG-23", d: 0,
    s: "An initiative blocks public IP addresses everywhere. A migration team needs public IPs in one resource group for 60 days. Auditors want the waiver recorded and want it to end automatically.",
    ask: "What do you create?",
    o: [
      ["A policy exemption with an expiration date", "Correct. An exemption records the waiver with a category and reason, and stops applying on the date you set."],
      ["A second policy with the Audit effect", "The original Deny would still block the public IPs."],
      ["A CanNotDelete lock on the resource group", "Locks do not change policy evaluation."],
      ["A custom RBAC role for the migration team", "Policy applies regardless of role."]
    ], a: [0],
    tip: "Temporary, documented exception to a policy = exemption. Permanent carve-out = excluded scope." },
  { id: "104-IG-24", d: 0,
    s: "You assigned a new policy ten minutes ago. The compliance page still shows 'Not started', and your manager wants results for a meeting in an hour.",
    ask: "What can you do?",
    o: [
      ["Nothing. Compliance is evaluated once every 24 hours only", "Regular evaluation runs about every 24 hours, but a new assignment is evaluated sooner and you can also trigger a scan."],
      ["Start an on-demand evaluation scan", "Correct. For example, az policy state trigger-scan starts an evaluation for the subscription or resource group."],
      ["Delete and recreate the assignment", "That restarts the wait."],
      ["Restart the resources in scope", "Restarting resources does not trigger policy evaluation."]
    ], a: [1],
    tip: "New assignments take a few minutes up to about 30 to apply. You can trigger a scan on demand." },
  { id: "104-IG-25", d: 0,
    s: "Your security baseline consists of 14 separate policy definitions. You want to assign them together, track compliance as one item, and add definitions later without new assignments.",
    ask: "What do you create?",
    o: [
      ["A management group", "A management group is a scope. It does not bundle definitions."],
      ["An initiative definition", "Correct. An initiative groups policy definitions so they are assigned and reported on as a set."],
      ["A resource group", "Resource groups hold resources, not policies."],
      ["A custom RBAC role", "Roles grant permissions. They do not group policies."]
    ], a: [1],
    tip: "Several policies managed as one = initiative (policy set)." },
  { id: "104-IG-26", d: 0,
    s: "Developers in a sandbox subscription keep deploying large GPU virtual machines. Finance wants only the B-series and D-series sizes on an approved list to be deployable.",
    ask: "What do you assign?",
    o: [
      ["The built-in policy 'Allowed virtual machine size SKUs'", "Correct. It denies creation of any VM whose size is not on the list you provide."],
      ["A budget with an alert at 80 percent", "A budget reports spending after the fact. It blocks nothing."],
      ["The Virtual Machine Contributor role", "A role cannot limit which sizes are chosen."],
      ["A ReadOnly lock on the subscription", "That would block all changes, not just large sizes."]
    ], a: [0],
    tip: "Restricting what can be deployed, such as sizes, regions or types, is a policy job." },
  { id: "104-IG-27", d: 0,
    s: "You add the tag Department=Finance to a resource group that contains 20 resources. Next day the cost report by Department shows nothing for those resources.",
    ask: "Why?",
    o: [
      ["Tags take a week to appear in cost reports", "New tags appear in cost data much sooner, and only for usage after they were applied."],
      ["Resources do not inherit tags from their resource group", "Correct. Each resource needs the tag itself. A Modify policy can copy tags from the group."],
      ["Tags cannot be used in cost reports", "Grouping costs by tag is a standard Cost analysis feature."],
      ["Only subscription tags are reported", "Resource tags are what cost reports group by."]
    ], a: [1],
    tip: "Tag inheritance is not automatic. Use an 'inherit a tag from the resource group' policy." },
  { id: "104-IG-28", d: 0,
    s: "The finance team must add and correct tags on every resource in a subscription. They must not be able to change or even open the resources' configuration.",
    ask: "Which role do you assign at the subscription scope?",
    o: [
      ["Contributor", "Contributor can change and delete every resource."],
      ["Tag Contributor", "Correct. It allows managing tags on resources without granting access to the resources themselves."],
      ["Reader", "Reader cannot write tags."],
      ["Cost Management Contributor", "It manages budgets and cost views, not tags."]
    ], a: [1],
    tip: "Tags only, nothing else = Tag Contributor." },
  { id: "104-IG-29", d: 0,
    s: "Your tenant has a management group hierarchy. A project team creates a new subscription and does not choose a management group for it.",
    ask: "Where is the subscription placed by default?",
    o: [
      ["In no management group", "Every subscription in a tenant with management groups belongs to one."],
      ["In the root management group", "Correct. New subscriptions land in the root group unless a different default group has been configured."],
      ["In the group with the fewest subscriptions", "Placement is not balanced automatically."],
      ["In the management group of the creator's department", "Azure has no knowledge of departments."]
    ], a: [1],
    tip: "Policies at the root management group reach every subscription, including new ones." },
  { id: "104-IG-30", d: 0,
    s: "Monthly spend has crept up. You want a built-in list of virtual machines that are underused and could be shut down or resized, with the estimated saving.",
    ask: "Which service gives you that?",
    o: [
      ["Azure Advisor", "Correct. Its cost recommendations identify idle and underused resources and estimate savings."],
      ["Azure Policy", "Policy enforces rules. It does not analyse utilisation."],
      ["Service Health", "Service Health reports Azure outages and maintenance."],
      ["Resource Graph Explorer", "It queries resource properties, not usage-based savings."]
    ], a: [0],
    tip: "Advisor covers cost, security, reliability, performance and operational excellence." },
  { id: "104-IG-31", d: 0,
    s: "Your company owns Windows Server licenses with active Software Assurance. It is moving 40 Windows servers to Azure virtual machines and wants to stop paying for the Windows license twice.",
    ask: "What do you enable on the virtual machines?",
    o: [
      ["Azure Hybrid Benefit", "Correct. It applies your existing licenses so you pay the base compute rate without the Windows license charge."],
      ["Spot pricing", "Spot gives discounted spare capacity that can be evicted. It is unrelated to licenses."],
      ["A budget", "A budget only alerts on spending."],
      ["Accelerated networking", "That improves network performance, not cost."]
    ], a: [0],
    tip: "Existing licenses = Hybrid Benefit. Steady usage commitment = reservations or savings plan." },
  { id: "104-IG-32", d: 0,
    s: "Every resource carries a Department tag. The CFO wants a monthly view of spending split by department.",
    ask: "How do you produce it?",
    o: [
      ["In Cost analysis, group by the Department tag", "Correct. Cost analysis can group and filter costs by any tag."],
      ["Create one budget per resource", "Budgets alert on thresholds. They do not produce a breakdown."],
      ["Export the activity log", "The activity log has operations, not costs."],
      ["Use Azure Advisor's cost score", "Advisor recommends savings. It does not report cost by tag."]
    ], a: [0],
    tip: "Cost by team or project relies on consistent tags plus Cost analysis grouping." },
  { id: "104-IG-33", d: 0,
    s: "The Paris office has its own IT technician. They should be able to reset passwords for Paris users only, and for nobody else in the tenant.",
    ask: "What do you configure?",
    o: [
      ["Assign the Password Administrator role tenant-wide", "They could then reset passwords for users in every office."],
      ["An administrative unit containing the Paris users, with the role assigned at that scope", "Correct. Administrative units limit a directory role to a subset of users, groups or devices."],
      ["A resource group for the Paris users", "Resource groups contain Azure resources, not users."],
      ["A management group named Paris", "Management groups organise subscriptions."]
    ], a: [1],
    tip: "Scope a directory role to part of the organisation = administrative unit." },
  { id: "104-IG-34", d: 0,
    s: "Twenty engineers need Contributor on a resource group. People join and leave the team every month, and you do not want to edit role assignments each time.",
    ask: "What is the recommended approach?",
    o: [
      ["Assign Contributor to each user individually", "Works, but every change means editing role assignments."],
      ["Assign Contributor to a security group and manage its membership", "Correct. Access follows group membership, so joiners and leavers are handled in one place."],
      ["Share one account between the engineers", "Shared accounts remove accountability and break auditing."],
      ["Assign Contributor at the subscription to save time", "That widens the scope far beyond what is needed."]
    ], a: [1],
    tip: "Assign roles to groups, not individuals." },
  { id: "104-IG-35", d: 0, multi: 2,
    s: "A subscription has a monthly budget of USD 10,000. Finance wants an email when real spending passes 80 percent, and an earlier warning when the month is projected to end above 100 percent.",
    ask: "Which two alert conditions do you add to the budget?",
    o: [
      ["An Actual condition at 80 percent", "Correct. Actual alerts fire when accrued cost crosses the threshold."],
      ["A Forecasted condition at 100 percent", "Correct. Forecasted alerts fire when the projected cost for the period crosses the threshold."],
      ["An Azure Policy with the Deny effect", "Policy does not evaluate spending."],
      ["A metric alert on VM CPU", "CPU is a performance metric with no link to budget thresholds."]
    ], a: [0, 1],
    tip: "Budget alerts come in two types: Actual and Forecasted." },
  { id: "104-IG-36", d: 0,
    s: "An auditor asks for a list of everyone who has any access to a specific storage account, including access inherited from the resource group and subscription.",
    ask: "Where do you find it?",
    o: [
      ["Access control (IAM) on the storage account, Role assignments tab", "Correct. It lists assignments at this resource and those inherited from higher scopes."],
      ["The storage account's access keys page", "It shows keys, not who holds roles."],
      ["Microsoft Entra ID, Users, All users", "That lists every user, not their access to this resource."],
      ["The Tags page of the storage account", "Tags carry metadata only."]
    ], a: [0],
    tip: "IAM at any scope shows direct and inherited assignments. 'Check access' answers it for one identity." }
);
