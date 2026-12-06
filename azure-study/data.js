// Study content. Original questions written against the public AZ-104 and AZ-305 skill outlines
// (versions dated April 17, 2026). Not real exam questions.
window.STUDY = {
  tracks: {
    az104: {
      code: "AZ-104",
      name: "Azure Administrator",
      blurb: "You do the work: build it, secure it, fix it.",
      link: "https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/",
      guide: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104",
      mock: { count: 20, minutes: 40 },
      domains: [
        { key: "IG", name: "Identities and governance", lo: 20, hi: 25 },
        { key: "ST", name: "Storage", lo: 15, hi: 20 },
        { key: "CO", name: "Compute", lo: 20, hi: 25 },
        { key: "NW", name: "Virtual networking", lo: 15, hi: 20 },
        { key: "MO", name: "Monitoring and maintenance", lo: 10, hi: 15 }
      ],
      questions: [
        // ---------- Identities and governance ----------
        { id: "104-IG-01", d: 0,
          s: "Finance asks for a way to review spending for the resource group rg-payroll. The analyst must not see costs for anything else and must not be able to change resources.",
          ask: "Which role assignment meets the request with the least privilege?",
          o: [
            ["Reader at the subscription scope", "Too broad. The analyst could see every resource and its cost in the subscription."],
            ["Cost Management Reader at the rg-payroll scope", "Correct. The role grants read access to cost data, and assigning it at the resource group limits it to that group."],
            ["Contributor at the rg-payroll scope", "Contributor can create, change and delete resources. The request is read-only."],
            ["Billing Reader at the subscription scope", "This exposes invoices and billing for the whole subscription, not one resource group."]
          ], a: [1],
          tip: "Every RBAC question has two halves: the smallest role and the narrowest scope. Check both." },
        { id: "104-IG-02", d: 0,
          s: "A new team lead has the Contributor role on a subscription. They report that they can deploy virtual machines but cannot create user accounts for two new hires.",
          ask: "What is the reason?",
          o: [
            ["Contributor must be assigned at the management group scope to create users", "Scope is not the problem. No Azure RBAC role creates directory users at any scope."],
            ["User accounts are managed by Microsoft Entra roles, not Azure RBAC roles", "Correct. Azure RBAC governs Azure resources. Creating users needs a Microsoft Entra role such as User Administrator."],
            ["A resource lock on the subscription blocks user creation", "Locks apply to Azure resources. They have no effect on directory objects."],
            ["The team lead needs the Owner role instead", "Owner adds the right to assign Azure roles. It still grants nothing in the directory."]
          ], a: [1],
          tip: "Two separate systems: Entra roles manage the directory (users, groups, apps). Azure RBAC roles manage resources (VMs, storage, networks)." },
        { id: "104-IG-03", d: 0,
          s: "Your company requires a CostCenter tag on everything. A policy now blocks new untagged resources, but 300 existing resources have no tag. Each should take the CostCenter value of its resource group, without being redeployed.",
          ask: "Which policy effect do you use, together with a remediation task?",
          o: [
            ["Audit", "Audit only reports non-compliance. It changes nothing."],
            ["Deny", "Deny blocks new or updated resources. It cannot fix resources that already exist."],
            ["Append", "Append adds fields during create or update requests only, and it does not support remediation of existing resources."],
            ["Modify", "Correct. Modify can add or change tags, and a remediation task applies it to existing resources using the assignment's managed identity."]
          ], a: [3],
          tip: "Existing resources need remediation. Only Modify and DeployIfNotExists support remediation tasks." },
        { id: "104-IG-04", d: 0,
          s: "To protect a production storage account, a colleague applied a ReadOnly lock to it. The next morning an application team reports that their deployment script fails when it tries to retrieve the account keys.",
          ask: "Why does the script fail?",
          o: [
            ["Listing account keys is a POST operation, which a ReadOnly lock blocks", "Correct. ReadOnly allows only GET operations on the control plane. List Keys is a POST, so it is denied."],
            ["A ReadOnly lock rotates the account keys automatically", "Locks never rotate keys or change data."],
            ["The lock removed the team's role assignments", "Locks do not alter RBAC. They restrict operations regardless of role, including for Owners."],
            ["ReadOnly locks disable the storage account's public endpoint", "Locks act on management operations. They do not change network access."]
          ], a: [0],
          tip: "ReadOnly locks have side effects because some 'read-like' actions are POST calls. CanNotDelete is the safer default for production." },
        { id: "104-IG-05", d: 0,
          s: "Your organization has 12 subscriptions. Security wants one set of policies applied to all of them, including any subscription added next year, with no per-subscription work.",
          ask: "Where do you assign the policy initiative?",
          o: [
            ["On each subscription, using a script", "This works today but a new subscription gets nothing until someone reruns the script."],
            ["On a management group that contains the subscriptions", "Correct. Assignments at a management group are inherited by every subscription in it, including ones moved in later."],
            ["On the Microsoft Entra tenant, as a Conditional Access policy", "Conditional Access controls sign-ins. It does not govern Azure resource configuration."],
            ["On one resource group in each subscription", "A resource group assignment covers only that group."]
          ], a: [1],
          tip: "Policy and RBAC both inherit downward: management group, subscription, resource group, resource." },
        { id: "104-IG-06", d: 0,
          s: "A dev lead has Contributor on the resource group rg-app. A contractor joins and needs Reader on the same group. The dev lead's attempt to assign the role fails. You want the dev lead to handle access for this group in future, with as little extra privilege as possible.",
          ask: "Which role do you add for the dev lead at the rg-app scope?",
          o: [
            ["Owner", "Owner works, but it grants more than needed here because the lead already has Contributor and only lacks role assignment rights."],
            ["Role Based Access Control Administrator", "Correct. It allows managing role assignments and nothing else. User Access Administrator would also work but is broader."],
            ["Security Admin", "Security Admin manages Microsoft Defender for Cloud settings. It cannot assign roles."],
            ["Contributor at the subscription scope", "Contributor at any scope explicitly excludes creating role assignments."]
          ], a: [1],
          tip: "Contributor = manage resources, cannot grant access. Granting access needs Microsoft.Authorization/roleAssignments/write." },
        { id: "104-IG-07", d: 0,
          s: "HR sets the department attribute on every user account. The Sales group must always contain exactly the users whose department is Sales, with no manual upkeep.",
          ask: "What do you configure?",
          o: [
            ["An assigned security group and a weekly access review", "Access reviews find stale members, but someone still adds and removes people by hand."],
            ["A security group with dynamic user membership and a rule on the department attribute", "Correct. Entra evaluates the rule and adds or removes users automatically. It requires Microsoft Entra ID P1 or higher."],
            ["An administrative unit scoped to Sales", "Administrative units delegate admin rights over a set of users. They are not groups you can assign access to."],
            ["A Microsoft 365 group with self-service joining", "Membership would depend on people joining themselves, which does not follow the HR attribute."]
          ], a: [1],
          tip: "Dynamic groups: membership by rule, needs P1, and you cannot add members manually." },
        { id: "104-IG-08", d: 0,
          s: "A sandbox subscription has a monthly budget of USD 500 with an alert at 100 percent. A manager assumes the virtual machines will shut down when the budget is reached.",
          ask: "What happens when spending reaches USD 500?",
          o: [
            ["Azure stops all virtual machines in the subscription", "Budgets never stop resources by themselves."],
            ["Azure disables the subscription until the next month", "That behavior belongs to spending limits on some credit-based offers, not to budgets."],
            ["An alert is sent, and resources keep running", "Correct. A budget only notifies. To act on it, attach an action group that triggers automation such as a runbook."],
            ["New deployments are denied by policy", "Budgets do not create policy. Deployments continue to work."]
          ], a: [2],
          tip: "Budgets alert. They do not enforce. Enforcement needs an action group wired to automation." },
        { id: "104-IG-09", d: 0,
          s: "An external consultant, who already has a work account at their own company, needs Contributor access to one resource group for three months.",
          ask: "What is the recommended way to give access?",
          o: [
            ["Create a new member account in your tenant and share its password", "This adds another credential to manage, and their own company's sign-in protections no longer apply."],
            ["Invite them as a guest user, then assign Contributor at the resource group", "Correct. B2B collaboration lets them sign in with their existing account, and RBAC limits what they reach."],
            ["Send them the access keys of the resources", "Keys bypass identity, cannot be scoped per person and leave no per-user audit trail."],
            ["Add their company as a second owner of the subscription", "A subscription is not co-owned by tenants, and the scope would be far too broad."]
          ], a: [1],
          tip: "External person = guest (B2B) invite plus a scoped role assignment." },
        { id: "104-IG-10", d: 0, multi: 2,
          s: "Compliance gives you two rules for a subscription: resources may only be created in East US and West US, and nobody, including Owners, may create public IP addresses.",
          ask: "Which two actions meet the rules?",
          o: [
            ["Assign the built-in 'Allowed locations' policy", "Correct. It denies resource creation outside the listed regions."],
            ["Assign the built-in 'Not allowed resource types' policy for public IP addresses", "Correct. Policy applies to everyone regardless of role, so it blocks Owners too."],
            ["Create a custom RBAC role without public IP permissions", "Owners still hold full permissions. RBAC cannot restrict a role someone already has."],
            ["Apply a CanNotDelete lock to the subscription", "Locks prevent deletion or changes of existing resources. They do not stop new resources being created."]
          ], a: [0, 1],
          tip: "RBAC answers 'who can act'. Policy answers 'what is allowed to exist', for everyone." },

        // ---------- Storage ----------
        { id: "104-ST-01", d: 1,
          s: "A reporting application stores data in blobs. The data must survive the loss of an availability zone and the loss of the whole region. During a regional outage, the app must still be able to read the data without waiting for a failover.",
          ask: "Which redundancy option do you choose?",
          o: [
            ["ZRS", "Zone-redundant storage survives a zone failure but keeps all copies in one region."],
            ["GRS", "Geo-redundant storage copies to a second region, but the primary copies sit in one datacenter and the secondary is not readable until failover."],
            ["GZRS", "Covers zones and regions, but the secondary is not readable until failover."],
            ["RA-GZRS", "Correct. Zone-redundant in the primary region, geo-replicated to a secondary, with read access to the secondary endpoint at any time."]
          ], a: [3],
          tip: "Read the option name left to right: RA = readable secondary, G = second region, Z = zones in the primary." },
        { id: "104-ST-02", d: 1,
          s: "You are Owner of a storage account. In the portal, with the authentication method set to your Microsoft Entra account, opening a container returns an authorization error.",
          ask: "What do you need?",
          o: [
            ["The storage account firewall must allow your IP address", "A firewall block produces a network error for all methods. Here the failure is specific to Entra authorization."],
            ["A data plane role such as Storage Blob Data Reader", "Correct. Owner covers management of the account. Reading blob data with Entra identity needs a Storage Blob Data role."],
            ["A higher subscription-level role", "Owner is already the highest management role. More of it does not add data access."],
            ["A SAS token is the only way to read blobs in the portal", "The portal supports Entra authorization once you hold a data role."]
          ], a: [1],
          tip: "Control plane and data plane are separate. Owner and Contributor manage the account. 'Storage Blob Data' roles read and write the data." },
        { id: "104-ST-03", d: 1,
          s: "A vendor needs read access to one container for seven days. Security requires that you can cut off the vendor early without rotating the storage account keys, because other applications use those keys.",
          ask: "What do you give the vendor?",
          o: [
            ["The storage account access key", "A key gives full access to the whole account and can only be revoked by rotating it."],
            ["An account SAS signed with the account key", "It can be limited in time, but the only way to revoke it early is to rotate the key that signed it."],
            ["A service SAS that references a stored access policy on the container", "Correct. Deleting or editing the stored access policy revokes the SAS immediately, with no key rotation."],
            ["Anonymous public read access on the container", "Anyone on the internet could read the data, and it is not limited to the vendor."]
          ], a: [2],
          tip: "Need to revoke a SAS early? Tie it to a stored access policy, or use a user delegation SAS and revoke the delegation key." },
        { id: "104-ST-04", d: 1,
          s: "Audit logs land in a container daily. After 30 days they are rarely read, after 180 days almost never, and after 7 years they must be deleted. You want the lowest storage cost with no scripts to maintain.",
          ask: "What do you configure?",
          o: [
            ["A lifecycle management policy with tiering and deletion rules", "Correct. Rules can move blobs to cooler tiers and delete them based on age, and the platform runs them daily."],
            ["An Azure Automation runbook that changes tiers nightly", "It would work, but it is custom code to maintain when a built-in feature does the job."],
            ["Object replication to a second account", "Replication copies data. It does not reduce cost or delete anything."],
            ["A time-based immutability policy", "Immutability prevents deletion and modification. It does not tier or clean up data."]
          ], a: [0],
          tip: "Age-based tiering or deletion of blobs = lifecycle management policy." },
        { id: "104-ST-05", d: 1,
          s: "A legal request arrives for a blob that was moved to the Archive tier last year. The lawyer tries to download it and gets an error.",
          ask: "What must happen before the blob can be read?",
          o: [
            ["Nothing, the download needs to be retried from a different region", "The region is irrelevant. Archived blobs are offline everywhere."],
            ["The blob must be rehydrated to an online tier, which can take hours", "Correct. Archive is offline storage. You change the tier to Hot, Cool or Cold, or copy it to an online tier, and wait up to about 15 hours at standard priority."],
            ["The account must be upgraded to premium performance", "Premium block blob accounts do not support the Archive tier at all."],
            ["A new SAS token with the 'archive' permission must be issued", "No such permission exists. Access rights do not make offline data readable."]
          ], a: [1],
          tip: "Hot, Cool and Cold are online. Archive is offline and needs rehydration before any read." },
        { id: "104-ST-06", d: 1,
          s: "Three branch offices each have a Windows file server that is running out of disk. Users want the same folders and fast local access. Head office wants one central copy in Azure and wants rarely used files to stop consuming local disk.",
          ask: "Which solution fits?",
          o: [
            ["Azure File Sync with cloud tiering", "Correct. The servers sync with an Azure file share, keep hot files locally and replace cold files with pointers that recall on demand."],
            ["AzCopy scheduled every night on each server", "A one-way copy does not keep three servers in sync and does not free local disk."],
            ["Blob storage with lifecycle management", "Blob storage is not a file server namespace for SMB users, and lifecycle rules do not manage local disks."],
            ["Mount the Azure file share directly on user PCs and remove the servers", "This can work, but every file access then crosses the WAN, which fails the fast local access requirement."]
          ], a: [0],
          tip: "Windows file servers plus a central cloud copy plus local caching = Azure File Sync." },
        { id: "104-ST-07", d: 1,
          s: "Security requires that a storage account is encrypted with a key your company controls in Azure Key Vault. When you select the vault, the portal refuses it.",
          ask: "Which setting on the key vault is the most likely cause?",
          o: [
            ["The vault uses the standard pricing tier", "Customer-managed keys work with standard vaults. Premium only adds HSM-backed keys."],
            ["Purge protection is not enabled", "Correct. Storage encryption with customer-managed keys requires soft delete and purge protection, so a deleted key cannot make data permanently unreadable."],
            ["The vault is in the same region as the storage account", "Same-region vaults are fully supported."],
            ["The vault has a resource lock", "A lock on the vault does not stop a storage account from using a key."]
          ], a: [1],
          tip: "Customer-managed keys: the vault needs soft delete and purge protection, and the storage account's managed identity needs permission to use the key." },
        { id: "104-ST-08", d: 1,
          s: "A regulator requires that trade records in a container cannot be changed or deleted by anyone, including account administrators, for seven years.",
          ask: "What do you configure?",
          o: [
            ["Blob soft delete with a 7-year retention", "Soft delete lets you recover deleted data, but administrators can still overwrite or permanently delete, and retention tops out at 365 days."],
            ["A CanNotDelete resource lock on the storage account", "The lock protects the account resource, not the blobs inside it, and an Owner can remove it."],
            ["A locked time-based retention policy (immutable storage)", "Correct. Once locked, blobs are write-once, read-many for the retention period and nobody can shorten it."],
            ["A lifecycle rule that deletes blobs after seven years", "This removes data at the end. It does nothing to prevent changes before then."]
          ], a: [2],
          tip: "'Nobody can modify or delete, not even admins' = immutable storage (WORM) with a locked policy." },

        // ---------- Compute ----------
        { id: "104-CO-01", d: 2,
          s: "A line-of-business app runs on two virtual machines in one region. The business wants the highest VM availability SLA Azure offers within that region and protection from a datacenter failure.",
          ask: "How do you deploy the two VMs?",
          o: [
            ["In one availability set", "An availability set protects against rack and update events inside one datacenter and has a lower SLA."],
            ["In two different availability zones", "Correct. Zones are physically separate datacenters, and two or more VMs across zones give the highest regional SLA (99.99 percent)."],
            ["On one larger VM with premium disks", "A single VM has a lower SLA and no protection from a datacenter outage."],
            ["In a proximity placement group", "Proximity placement reduces latency by keeping VMs close together. It works against resilience."]
          ], a: [1],
          tip: "Availability set = one datacenter, 99.95. Availability zones = separate datacenters, 99.99." },
        { id: "104-CO-02", d: 2,
          s: "You try to resize a running VM that belongs to an availability set. The size you want is missing from the list, although it is offered in the region.",
          ask: "What do you do?",
          o: [
            ["Stop (deallocate) all VMs in the availability set, then resize", "Correct. The set is pinned to a hardware cluster. Deallocating every VM in it lets Azure place the set on a cluster that supports the new size."],
            ["Restart the VM from inside the operating system", "A guest restart keeps the VM on the same hardware."],
            ["Request a quota increase", "A quota problem produces a quota error on deployment. It does not hide sizes from the list."],
            ["Move the VM to another resource group", "Resource groups are logical containers and have no effect on hardware."]
          ], a: [0],
          tip: "Stopped from the OS still bills and holds hardware. Stopped (deallocated) releases it." },
        { id: "104-CO-03", d: 2,
          s: "A VM was deployed into the wrong virtual network. It must end up in vnet-prod in the same region, keeping its OS disk and data.",
          ask: "How do you get it there?",
          o: [
            ["Change the virtual network on the VM's network interface", "A network interface can move between subnets of the same virtual network, not to another virtual network."],
            ["Delete the VM but keep its disks, then create a new VM from the OS disk in vnet-prod", "Correct. A VM cannot change virtual networks. You recreate it from the existing disks."],
            ["Use the Move operation to move the VM to vnet-prod's resource group", "Moving between resource groups changes nothing about networking."],
            ["Add a second network interface in vnet-prod", "All network interfaces on a VM must be in the same virtual network."]
          ], a: [1],
          tip: "A VM is bound to its virtual network for life. Subnet changes are fine. A new network means redeploy." },
        { id: "104-CO-04", d: 2,
          s: "An auditor requires that VM data is encrypted on the host server itself, including temporary disks and disk caches, and that data flows encrypted to the storage service. You do not want to manage anything inside the guest OS.",
          ask: "Which feature meets this?",
          o: [
            ["Server-side encryption of managed disks only", "This is on by default and encrypts data at rest in storage, but not temp disks or host caches."],
            ["Encryption at host", "Correct. It encrypts temp disks, caches and data in transit to storage on the VM host, with no guest agent."],
            ["A CanNotDelete lock on the disks", "Locks do not encrypt anything."],
            ["Storage account firewall rules", "Network rules control access. They are not encryption."]
          ], a: [1],
          tip: "Temp disk and cache encrypted, nothing in the guest = encryption at host." },
        { id: "104-CO-05", d: 2,
          s: "A colleague deployed a Bicep file to rg-shared using Complete mode. Afterwards a storage account that had been created by hand in that resource group was gone.",
          ask: "Why?",
          o: [
            ["Complete mode deletes resources in the resource group that the template does not define", "Correct. Incremental mode, the default, leaves unlisted resources alone. Complete mode removes them."],
            ["Bicep cannot coexist with manually created resources", "It can. Incremental deployments add and update without touching other resources."],
            ["The deployment hit a quota and Azure removed the oldest resource", "Azure never deletes resources to make room."],
            ["The storage account had no tags, so policy removed it", "Policy can deny or modify. It does not delete resources."]
          ], a: [0],
          tip: "Default is Incremental. Run what-if before any Complete mode deployment." },
        { id: "104-CO-06", d: 2,
          s: "A web app on App Service ships every Friday. The team wants to warm up the new version, switch traffic to it with no downtime, and be able to go back within seconds if it misbehaves.",
          ask: "What do you set up?",
          o: [
            ["A second App Service plan in another region and a DNS change", "DNS changes take time to propagate, so the switch and the rollback are slow."],
            ["A staging deployment slot that you swap with production", "Correct. The slot is warmed before the swap, the swap is near instant and swapping again rolls back. Slots need the Standard tier or higher."],
            ["Scale out to more instances during the release", "More instances add capacity. They do not separate the old and new versions."],
            ["Restart the app after copying the new files", "A restart means downtime and there is nothing to roll back to."]
          ], a: [1],
          tip: "Zero-downtime release with instant rollback on App Service = deployment slots and swap." },
        { id: "104-CO-07", d: 2,
          s: "A data team has a container image that converts files. It runs for ten minutes once a night, needs no inbound traffic, and nobody on the team wants to operate a cluster.",
          ask: "Which service is the simplest fit?",
          o: [
            ["Azure Kubernetes Service", "It would run the job, but you take on a cluster to patch, scale and pay for."],
            ["A virtual machine scale set with Docker installed", "You would manage the OS, Docker and scaling yourself."],
            ["Azure Container Instances", "Correct. It runs a container on demand with no cluster or VM, billed per second while it runs."],
            ["App Service on the Free tier", "App Service hosts always-listening web apps, and the Free tier does not run custom containers."]
          ], a: [2],
          tip: "One container, short-lived, no orchestration = Container Instances. Microservices that scale on events = Container Apps." },
        { id: "104-CO-08", d: 2,
          s: "A container app must pull its image from a private Azure Container Registry. Security forbids the registry admin account and any stored passwords.",
          ask: "How do you grant the pull?",
          o: [
            ["Enable the admin user and store its password as a secret", "This is exactly the stored shared credential security has forbidden."],
            ["Give the app a managed identity and assign it the AcrPull role on the registry", "Correct. The platform handles the identity's credentials, and AcrPull allows pulling images and nothing more."],
            ["Make the registry repository public", "Azure Container Registry anonymous pull exposes the image to everyone."],
            ["Assign the app's identity the Contributor role on the registry", "Contributor could push images and change the registry. Only pull is needed."]
          ], a: [1],
          tip: "Azure service to Azure service with no secrets = managed identity plus the narrowest data role." },
        { id: "104-CO-09", d: 2, multi: 2,
          s: "A Linux VM has no public IP, and the jump host is down. You must run a short diagnostic script inside the VM right now. The VM agent is healthy.",
          ask: "Which two options can run the script without network access to the VM?",
          o: [
            ["Run Command", "Correct. It sends the script through the Azure control plane to the VM agent."],
            ["Custom Script Extension", "Correct. The extension is delivered by the VM agent and runs a script you supply."],
            ["SSH from your laptop", "There is no route to the VM without a public IP, VPN or jump host."],
            ["Network Watcher IP flow verify", "It tests whether NSG rules allow a packet. It does not execute anything in the VM."]
          ], a: [0, 1],
          tip: "The VM agent is a management back door: Run Command, extensions and password reset work without inbound connectivity." },

        // ---------- Virtual networking ----------
        { id: "104-NW-01", d: 3,
          s: "A web VM stopped receiving HTTPS traffic after a change. The subnet's NSG has a rule allowing TCP 443 from the internet. Someone attached a new, empty NSG to the VM's network interface.",
          ask: "Why is traffic blocked?",
          o: [
            ["An NSG on a network interface overrides and disables the subnet NSG", "Neither overrides the other. Both are evaluated."],
            ["Inbound traffic must be allowed by both NSGs, and the new one only has default rules", "Correct. Inbound is checked at the subnet NSG, then the NIC NSG. The default DenyAllInBound rule on the empty NSG drops internet traffic."],
            ["Two NSGs on the same path is unsupported, so Azure drops everything", "It is supported. It is simply easy to misconfigure."],
            ["NSG rules need 24 hours to propagate", "Rule changes take effect within seconds to a few minutes."]
          ], a: [1],
          tip: "With two NSGs, traffic needs an allow in each. Inbound: subnet then NIC. Outbound: NIC then subnet." },
        { id: "104-NW-02", d: 3,
          s: "vnet-hub is peered with vnet-a and with vnet-b. VMs in vnet-a reach the hub, and VMs in vnet-b reach the hub, but vnet-a and vnet-b cannot reach each other.",
          ask: "What explains this?",
          o: [
            ["Peering is not transitive", "Correct. Each peering connects exactly two networks. A to B needs its own peering, or routing through a network virtual appliance or firewall in the hub."],
            ["The address spaces of vnet-a and vnet-b overlap", "Overlap would prevent peering to the same hub, and both peerings are working."],
            ["Peering only carries traffic toward the hub", "Peering is bidirectional once both sides are configured."],
            ["The VMs need public IP addresses", "Peered networks communicate over private addresses."]
          ], a: [0],
          tip: "Hub and spoke does not mean spoke to spoke. That path needs a direct peering or a routing device plus user-defined routes." },
        { id: "104-NW-03", d: 3,
          s: "The hub network has a VPN gateway to the head office. A spoke network is peered with the hub, and its VMs must reach head office through that gateway. You do not want a second gateway.",
          ask: "Which peering settings do you enable?",
          o: [
            ["'Allow gateway transit' on the hub side and 'Use remote gateways' on the spoke side", "Correct. The hub offers its gateway and the spoke opts in to use it."],
            ["'Allow forwarded traffic' on both sides only", "Forwarded traffic lets a network accept packets relayed by an appliance. It does not share a gateway."],
            ["'Use remote gateways' on the hub side", "The hub owns the gateway. The remote gateway setting belongs on the spoke."],
            ["Nothing. Peered networks share gateways automatically", "Gateway sharing is off by default."]
          ], a: [0],
          tip: "The side with the gateway allows transit. The side without it uses the remote gateway." },
        { id: "104-NW-04", d: 3,
          s: "An Azure SQL database must be reachable from VMs in a virtual network and from on-premises servers over the site-to-site VPN, always on a private IP address. Public network access will be disabled.",
          ask: "What do you deploy?",
          o: [
            ["A service endpoint on the VM subnet", "Service endpoints secure access from a subnet but the database keeps its public endpoint, and they do not extend to on-premises."],
            ["A private endpoint for the database, with private DNS", "Correct. The database gets a private IP in the virtual network that both the VMs and on-premises clients can reach over the VPN."],
            ["A server firewall rule for the VPN's public IP", "This still uses the public endpoint, which is being disabled."],
            ["A NAT gateway on the VM subnet", "NAT gateway provides outbound internet connectivity. It gives the database no private address."]
          ], a: [1],
          tip: "Service endpoint: subnet-only, target stays public. Private endpoint: private IP, reachable from peered networks and on-premises." },
        { id: "104-NW-05", d: 3,
          s: "A website runs on a pool of VMs in one region. Requests to /images must go to one set of servers and /api to another. TLS should end at the load balancer, and common web attacks should be filtered.",
          ask: "Which service do you put in front?",
          o: [
            ["Azure Load Balancer", "It works at layer 4 (TCP and UDP). It cannot route by URL path, end TLS or filter web attacks."],
            ["Azure Application Gateway with WAF", "Correct. A regional layer 7 load balancer with path-based routing, TLS termination and a web application firewall."],
            ["Traffic Manager", "It is DNS-based routing between endpoints. It never sees the request path."],
            ["A NAT gateway", "It handles outbound connections from a subnet, not inbound web traffic."]
          ], a: [1],
          tip: "Layer 4, any TCP or UDP = Load Balancer. HTTP features inside a region = Application Gateway." },
        { id: "104-NW-06", d: 3,
          s: "VMs in two peered virtual networks must resolve each other by name, for example app01.corp.internal. You do not want to run DNS servers, and new VMs should get records automatically.",
          ask: "What do you configure?",
          o: [
            ["A public DNS zone for corp.internal", "Public zones are for names resolvable from the internet, and they have no auto-registration of VMs."],
            ["An Azure Private DNS zone linked to both networks, with auto-registration enabled", "Correct. Linked networks resolve the zone, and auto-registration creates and removes VM records for you."],
            ["Hosts files on every VM", "It works until the first IP change, and it is manual upkeep on every machine."],
            ["Nothing. Azure-provided DNS resolves names across peered networks", "The built-in name resolution only works within a single virtual network."]
          ], a: [1],
          tip: "Private names across virtual networks = Private DNS zone plus virtual network links." },
        { id: "104-NW-07", d: 3,
          s: "Security wants every outbound internet connection from the app subnet inspected by the firewall at 10.0.100.4.",
          ask: "What do you create and associate with the app subnet?",
          o: [
            ["An NSG rule that allows outbound traffic to 10.0.100.4", "NSGs allow or deny traffic. They do not change where it is sent."],
            ["A route table with a 0.0.0.0/0 route whose next hop is the virtual appliance 10.0.100.4", "Correct. The user-defined route overrides the default system route to the internet."],
            ["A service endpoint for Microsoft.Internet", "No such service endpoint exists. Service endpoints are for specific Azure services."],
            ["A private DNS zone that points internet names at the firewall", "DNS answers do not change routing, and this would break name resolution."]
          ], a: [1],
          tip: "Change the path = route table (UDR). Allow or block = NSG." },
        { id: "104-NW-08", d: 3,
          s: "Administrators need RDP and SSH access to VMs that have no public IP addresses, from the Azure portal, with nothing exposed to the internet on the VMs. You plan to deploy Azure Bastion (Basic SKU).",
          ask: "What must exist in the virtual network first?",
          o: [
            ["A subnet named AzureBastionSubnet with a /26 or larger prefix", "Correct. Bastion deploys only into a dedicated subnet with exactly that name and at least a /26."],
            ["A subnet named GatewaySubnet", "That name is reserved for VPN and ExpressRoute gateways."],
            ["A public IP address on each VM", "Removing those is the reason for using Bastion."],
            ["An NSG rule allowing 3389 from the internet to the VMs", "Bastion connects to the VMs over private IPs. Opening RDP to the internet is the risk being avoided."]
          ], a: [0],
          tip: "Reserved subnet names to memorize: AzureBastionSubnet, GatewaySubnet, AzureFirewallSubnet." },

        // ---------- Monitoring and maintenance ----------
        { id: "104-MO-01", d: 4,
          s: "The on-call engineer should get an email and a text message when average CPU on a production VM stays above 90 percent for five minutes. The same contacts will be reused by other alerts later.",
          ask: "What do you create?",
          o: [
            ["A metric alert rule that uses an action group", "Correct. The rule defines the condition. The action group holds the reusable notification targets."],
            ["A budget with an email recipient", "Budgets watch cost, not performance."],
            ["A diagnostic setting that sends metrics to a storage account", "This archives data. It notifies nobody."],
            ["An activity log alert", "Activity log alerts fire on management events such as a VM being deleted, not on metric values."]
          ], a: [0],
          tip: "Alert rule = when. Action group = who and how. One action group can serve many rules." },
        { id: "104-MO-02", d: 4,
          s: "You need Windows event logs and guest performance counters from 40 VMs in a Log Analytics workspace, so the team can query them with KQL. Different VM groups need different sets of logs.",
          ask: "What do you deploy?",
          o: [
            ["Azure Monitor Agent, with data collection rules", "Correct. The agent runs in the guest, and each data collection rule says what to collect and where to send it. Rules can be associated with different VMs."],
            ["Platform metrics only", "Host metrics such as CPU arrive without an agent, but event logs and guest counters do not."],
            ["A diagnostic setting on the subscription", "That exports the activity log, which records management operations, not guest data."],
            ["Network Watcher on every VM", "Network Watcher diagnoses network problems. It does not collect event logs."]
          ], a: [0],
          tip: "Data from inside the OS needs the Azure Monitor Agent plus a data collection rule." },
        { id: "104-MO-03", d: 4,
          s: "A VM in West Europe must be protected with Azure Backup. The company already has a Recovery Services vault in East US and wants to reuse it.",
          ask: "Can the existing vault protect this VM?",
          o: [
            ["Yes, vaults protect VMs in any region", "A vault only protects data sources in its own region."],
            ["Yes, after enabling cross-region restore on the vault", "Cross-region restore lets you restore into the paired region. It does not let a vault back up VMs from other regions."],
            ["No, the vault must be in the same region as the VM", "Correct. Create a vault in West Europe for this VM."],
            ["No, each VM needs its own vault", "One vault protects many VMs, as long as they are in its region."]
          ], a: [2],
          tip: "Backup vault and the VM it backs up: same region. They may be in different resource groups." },
        { id: "104-MO-04", d: 4,
          s: "An application on VMs in East US needs disaster recovery to West US. Management wants data loss limited to minutes and a recovery drill twice a year that does not disturb production.",
          ask: "What do you use?",
          o: [
            ["Azure Backup with daily backups and cross-region restore", "Daily backups mean up to a day of data loss, and restores take longer than a failover."],
            ["Azure Site Recovery with test failover", "Correct. It replicates VMs continuously to the second region, and a test failover starts copies in an isolated network without touching production."],
            ["Availability zones", "Zones protect against a datacenter failure inside one region, not a regional outage."],
            ["VM snapshots copied by script every hour", "Hourly snapshots miss the minutes target and give no orchestrated failover."]
          ], a: [1],
          tip: "Backup = restore data, RPO in hours. Site Recovery = fail the workload over, RPO in minutes." },
        { id: "104-MO-05", d: 4,
          s: "An app VM cannot connect to a database VM on TCP 1433 in the same virtual network. Several NSGs apply and you need to know quickly which rule is dropping the traffic.",
          ask: "Which Network Watcher tool tells you the rule?",
          o: [
            ["IP flow verify", "Correct. You give it source, destination, port and protocol, and it reports allow or deny and the name of the NSG rule responsible."],
            ["Next hop", "Next hop shows where routing sends a packet. It says nothing about NSG rules."],
            ["Packet capture", "A capture shows packets on the VM. It does not name the rule that blocked them."],
            ["Topology", "Topology draws the resources and their relationships. It does not evaluate rules."]
          ], a: [0],
          tip: "Blocked by a rule? IP flow verify. Sent the wrong way? Next hop. Need both in one test? Connection troubleshoot." }
      ],
      cards: [
        ["Azure RBAC role vs. Microsoft Entra role", "RBAC roles control Azure resources at a scope (management group, subscription, resource group, resource). Entra roles control directory objects such as users, groups and app registrations."],
        ["Owner vs. Contributor vs. User Access Administrator", "Owner: everything, including granting access. Contributor: everything except granting access. User Access Administrator: only granting access."],
        ["Azure Policy vs. RBAC", "RBAC limits what a person can do. Policy limits what configurations may exist, and it applies to everyone, Owners included."],
        ["Policy effects: Deny, Audit, Modify, DeployIfNotExists", "Deny blocks the request. Audit only reports. Modify changes properties such as tags. DeployIfNotExists deploys a companion resource. The last two can remediate existing resources."],
        ["CanNotDelete lock vs. ReadOnly lock", "CanNotDelete: read and modify allowed, delete blocked. ReadOnly: only GET operations, which also blocks actions like listing storage keys. Locks apply to all roles."],
        ["LRS, ZRS, GRS, GZRS", "LRS: 3 copies in one datacenter. ZRS: 3 copies across zones in one region. GRS: LRS plus an async copy to a paired region. GZRS: ZRS plus the paired-region copy. An RA- prefix makes the secondary readable."],
        ["Hot, Cool, Cold, Archive", "Hot: frequent access. Cool: at least 30 days. Cold: at least 90 days. Archive: at least 180 days and offline, so it must be rehydrated before reading."],
        ["Account SAS, service SAS, user delegation SAS", "Account SAS: signed with the account key, can span services. Service SAS: one service, can use a stored access policy. User delegation SAS: signed with Entra credentials, Blob storage only, the preferred option."],
        ["Storage: control plane vs. data plane roles", "Owner, Contributor and Reader manage the account resource. Storage Blob Data Reader, Contributor and Owner grant access to the data itself with Entra authentication."],
        ["Azure Files vs. Blob storage", "Files: SMB or NFS shares that mount like a network drive. Blob: object storage reached over HTTPS, with access tiers and lifecycle rules."],
        ["Availability set vs. availability zone", "Set: spreads VMs across fault and update domains in one datacenter, 99.95 percent. Zones: separate datacenters in a region, 99.99 percent with two or more VMs."],
        ["Stopped vs. Stopped (deallocated)", "Stopped from inside the OS: still allocated and still billed for compute. Deallocated: hardware released, no compute charge, dynamic public IP may change."],
        ["Scale up vs. scale out", "Up (vertical): a bigger size, usually with a restart. Out (horizontal): more instances, which is what autoscale does."],
        ["Container Instances vs. Container Apps vs. AKS", "Container Instances: single containers on demand. Container Apps: serverless microservices with scaling and ingress. AKS: full Kubernetes that you operate."],
        ["Incremental vs. Complete deployment mode", "Incremental (default): add and update, leave other resources alone. Complete: delete anything in the resource group that the template does not define."],
        ["az deployment group what-if", "Previews what a Bicep or ARM deployment would create, change or delete, without changing anything."],
        ["NSG vs. Azure Firewall", "NSG: free layer 3 and 4 allow and deny rules on subnets and NICs. Azure Firewall: managed, stateful, central service with FQDN filtering and threat intelligence."],
        ["NSG vs. route table", "NSG decides whether traffic is allowed. A route table (user-defined routes) decides where traffic goes."],
        ["Service endpoint vs. private endpoint", "Service endpoint: the subnet reaches the service's public endpoint over the backbone, Azure-only. Private endpoint: the service gets a private IP in your network, reachable from peered networks and on-premises."],
        ["Load Balancer, Application Gateway, Front Door, Traffic Manager", "Load Balancer: regional, layer 4. Application Gateway: regional, layer 7 with WAF. Front Door: global, layer 7 with WAF. Traffic Manager: global, DNS-based."],
        ["Site-to-site VPN vs. ExpressRoute", "VPN: encrypted tunnel over the internet, quick and cheap. ExpressRoute: private circuit through a provider, higher and more predictable bandwidth, not over the internet."],
        ["Reserved subnet names", "GatewaySubnet (VPN and ExpressRoute gateways), AzureBastionSubnet (/26 or larger), AzureFirewallSubnet (/26)."],
        ["Metric alert, log alert, activity log alert", "Metric: numeric platform values, near real time. Log: a KQL query over a Log Analytics workspace. Activity log: management events such as deletions or service health."],
        ["Azure Backup vs. Azure Site Recovery", "Backup: restore files, disks or VMs from recovery points. Site Recovery: continuous replication and failover of whole workloads to another region."],
        ["IP flow verify vs. next hop vs. connection troubleshoot", "IP flow verify: which NSG rule allows or denies a packet. Next hop: where routing sends it. Connection troubleshoot: an end-to-end test that checks both."]
      ]
    },

    az305: {
      code: "AZ-305",
      name: "Azure Solutions Architect",
      blurb: "You choose the design and defend the trade-offs.",
      link: "https://learn.microsoft.com/en-us/credentials/certifications/exams/az-305/",
      guide: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-305",
      mock: { count: 10, minutes: 25 },
      domains: [
        { key: "IG", name: "Identity, governance and monitoring", lo: 25, hi: 30 },
        { key: "DS", name: "Data storage", lo: 20, hi: 25 },
        { key: "BC", name: "Business continuity", lo: 15, hi: 20 },
        { key: "IN", name: "Infrastructure", lo: 30, hi: 35 }
      ],
      questions: [
        { id: "305-IG-01", d: 0,
          s: "Twelve VMs in a scale set run an API that reads secrets from Key Vault. The design must store no credentials in code or configuration. The identity must exist before the VMs do, so access can be approved in advance, and all instances should share it.",
          ask: "Which identity do you recommend?",
          o: [
            ["A service principal with a client secret in an app setting", "A stored secret is what the requirement rules out, and it must be rotated."],
            ["A system-assigned managed identity on each VM", "No stored credentials, but each identity is created with its VM, so access cannot be granted beforehand and there would be twelve assignments."],
            ["A user-assigned managed identity attached to the scale set", "Correct. It is a standalone resource you can create and authorize first, then share across every instance."],
            ["A shared user account with MFA disabled", "User accounts are for people. This weakens security and stores a password."]
          ], a: [2],
          tip: "System-assigned: one resource, same lifecycle. User-assigned: independent lifecycle, shareable, can be authorized in advance." },
        { id: "305-IG-02", d: 0,
          s: "A company has 40 subscriptions across three business units. Corporate security needs one baseline everywhere. Each business unit needs extra policies of its own. Production and non-production need different rules inside each unit.",
          ask: "Which structure do you design?",
          o: [
            ["One subscription with a resource group per team", "It removes subscription-level isolation of quotas, billing and blast radius, and it will not hold 40 workloads cleanly."],
            ["A management group hierarchy: root baseline, a group per business unit, production and non-production groups beneath", "Correct. Policy and RBAC inherit down the hierarchy, so each level adds only what is specific to it."],
            ["Separate Microsoft Entra tenants for each business unit", "Multiple tenants split identity and make a common baseline much harder to enforce."],
            ["Tags on every subscription, with scripts that apply policy by tag", "Tags describe. They do not enforce, and scripted assignment drifts."]
          ], a: [1],
          tip: "Governance that differs by level of the organization maps to a management group hierarchy." },
        { id: "305-IG-03", d: 0,
          s: "Operations wants to query logs from all 40 subscriptions in one place. Application teams must only see logs from their own resources. Logs must be kept for two years at the lowest cost, and old data is rarely queried.",
          ask: "Which design do you recommend?",
          o: [
            ["A Log Analytics workspace per application team", "Isolation is simple, but operations loses the single place to query and every cross-team query spans workspaces."],
            ["One central Log Analytics workspace with resource-context access control and long-term retention for older data", "Correct. One workspace gives a single query surface, resource-context access limits each team to logs from resources they can read, and long-term retention keeps old data cheaply."],
            ["Send all logs to a storage account only", "Storage is cheap for archive, but it cannot be queried with KQL or drive alerts."],
            ["Keep logs in each resource's default diagnostics for two years", "Platform defaults keep data for short periods and provide no central query."]
          ], a: [1],
          tip: "Start from one workspace and split only for a reason such as data residency or separate tenants." },
        { id: "305-DS-01", d: 1,
          s: "A retail app serves users on three continents. It needs writes accepted in every region, single-digit millisecond reads, a flexible JSON schema, and it can tolerate brief inconsistency between regions.",
          ask: "Which data store do you recommend?",
          o: [
            ["Azure SQL Database with active geo-replication", "Geo-replicas are readable, but only one region accepts writes."],
            ["Azure Cosmos DB with multi-region writes", "Correct. It replicates globally, accepts writes in every region, stores schema-free JSON and offers tunable consistency."],
            ["Azure Table storage with RA-GRS", "The secondary is read-only and replication is asynchronous to a single paired region."],
            ["Azure Database for PostgreSQL with read replicas", "Read replicas scale reads. Writes still go to one primary."]
          ], a: [1],
          tip: "Global distribution, multi-region writes, flexible schema and tunable consistency point to Cosmos DB." },
        { id: "305-DS-02", d: 1,
          s: "A company is moving 60 SQL Server databases to Azure with minimal code change. The applications rely on SQL Server Agent jobs, cross-database queries and CLR. The team wants Microsoft to handle patching and backups.",
          ask: "Which target do you recommend?",
          o: [
            ["Azure SQL Database single databases", "Fully managed, but it lacks SQL Server Agent and instance-scoped features such as cross-database queries, so applications would need changes."],
            ["Azure SQL Managed Instance", "Correct. It offers near-complete SQL Server instance compatibility, including Agent, cross-database queries and CLR, as a managed service."],
            ["SQL Server on Azure Virtual Machines", "Fully compatible, but the team would still patch and back up, which they want to hand over."],
            ["Azure Cosmos DB", "A different data model. This is a rewrite, not a migration."]
          ], a: [1],
          tip: "Instance-level features plus a managed service = SQL Managed Instance. Full OS control = SQL Server on a VM." },
        { id: "305-BC-01", d: 2,
          s: "An internal app runs on six VMs. The business accepts 15 minutes of data loss and two hours to recover from a regional outage. Cost matters more than instant failover.",
          ask: "Which design meets the targets at the lowest cost?",
          o: [
            ["Active-active deployment in two regions behind a global load balancer", "It meets the targets but pays for a full second environment all year, which the business does not need."],
            ["Azure Site Recovery replicating the VMs to a second region", "Correct. Continuous replication meets a minutes-level RPO, failover fits within two hours, and you pay mainly for storage until you fail over."],
            ["Daily Azure Backup with cross-region restore", "Up to 24 hours of data loss misses the 15-minute target."],
            ["Availability zones in the current region", "Zones do not protect against a regional outage."]
          ], a: [1],
          tip: "Match the design to the stated RPO and RTO. Paying for better than required is a wrong answer on this exam." },
        { id: "305-BC-02", d: 2,
          s: "An Azure SQL database backs a customer portal. If the region fails, the database must fail over automatically to another region, and the application must keep using the same connection string.",
          ask: "What do you recommend?",
          o: [
            ["Active geo-replication with a manual failover runbook", "It provides the secondary, but failover is manual and each replica has its own server name."],
            ["An auto-failover group", "Correct. It manages replication and failover of the databases and provides listener endpoints that keep pointing at the current primary."],
            ["Zone-redundant configuration", "This protects against a zone failure within one region only."],
            ["Long-term retention backups", "Restoring from backup takes far longer and is not automatic failover."]
          ], a: [1],
          tip: "Same connection string after a regional failover = failover group listener." },
        { id: "305-IN-01", d: 3,
          s: "An order system must process each customer's messages in order, exactly once, move failed messages aside for inspection, and let several services subscribe to the same order events.",
          ask: "Which messaging service do you recommend?",
          o: [
            ["Azure Queue Storage", "Simple and cheap, but no ordering guarantee, no topics and no built-in dead-lettering."],
            ["Azure Service Bus", "Correct. Sessions give ordered handling, duplicate detection and transactions support exactly-once processing, and topics with dead-letter queues cover the rest."],
            ["Azure Event Grid", "It routes lightweight event notifications. It is not a broker for ordered transactional commands."],
            ["Azure Event Hubs", "Built for high-volume telemetry streams, not per-message settlement and dead-lettering."]
          ], a: [1],
          tip: "Enterprise messaging words: ordering, transactions, dead-letter, topics. They map to Service Bus." },
        { id: "305-IN-02", d: 3,
          s: "A public web app runs in two regions. Users should reach the nearest healthy region, failover should take seconds, TLS should end at the edge, and one WAF policy should protect both regions.",
          ask: "Which service do you put in front?",
          o: [
            ["Traffic Manager", "DNS-based routing depends on client DNS caching, so failover is slower, and it offers no TLS termination or WAF."],
            ["Azure Front Door", "Correct. A global layer 7 entry point with fast failover, edge TLS termination and an attached WAF policy."],
            ["Application Gateway in one region", "It is regional. If its region fails, so does the entry point."],
            ["A cross-region Load Balancer", "It is layer 4, so no TLS termination or WAF."]
          ], a: [1],
          tip: "Global plus HTTP = Front Door. Global plus non-HTTP = Traffic Manager or cross-region Load Balancer." },
        { id: "305-IN-03", d: 3,
          s: "A bank connects its datacenter to Azure. Traffic must not cross the public internet, bandwidth must be 10 Gbps with predictable latency, and connectivity must survive the failure of the primary link at reasonable cost.",
          ask: "Which design do you recommend?",
          o: [
            ["Two site-to-site VPN tunnels", "VPN runs over the internet and cannot provide 10 Gbps or predictable latency."],
            ["ExpressRoute with a site-to-site VPN as failover", "Correct. ExpressRoute gives private, high-bandwidth connectivity. The VPN is a low-cost backup path if the circuit fails."],
            ["Point-to-site VPN for each server", "Point-to-site is for individual client devices, not datacenter connectivity."],
            ["Virtual network peering", "Peering connects Azure virtual networks to each other, not to on-premises."]
          ], a: [1],
          tip: "Private, predictable, high bandwidth = ExpressRoute. Add VPN for cheap resilience or a second circuit for full resilience." }
      ],
      cards: [
        ["System-assigned vs. user-assigned managed identity", "System-assigned: tied to one resource and deleted with it. User-assigned: a standalone resource shared by many, can be authorized before workloads exist."],
        ["RPO vs. RTO", "RPO: how much data you can lose, measured back in time. RTO: how long you can be down. The requirement sets the cheapest design that meets both."],
        ["Azure SQL Database vs. SQL Managed Instance vs. SQL on VM", "SQL Database: modern apps, least admin. Managed Instance: SQL Server instance features as a service. SQL on VM: full control of OS and engine, most admin."],
        ["Active geo-replication vs. auto-failover group", "Geo-replication: readable secondaries per database, manual failover. Failover group: groups databases, can fail over automatically and keeps a stable listener endpoint."],
        ["Storage queue, Service Bus, Event Grid, Event Hubs", "Storage queue: simple backlog. Service Bus: enterprise messaging with ordering and transactions. Event Grid: reactive event routing. Event Hubs: high-volume streaming."],
        ["Front Door vs. Traffic Manager vs. Application Gateway", "Front Door: global layer 7 with WAF. Traffic Manager: global DNS-based, any protocol. Application Gateway: regional layer 7 with WAF."],
        ["Cosmos DB consistency levels", "Strong, bounded staleness, session, consistent prefix, eventual. Stronger means higher latency and lower availability. Session is the default."],
        ["Hub-and-spoke vs. Virtual WAN", "Hub-and-spoke: you build and route the hub yourself. Virtual WAN: Microsoft-managed hubs for large-scale branch and multi-region connectivity."],
        ["Azure Policy vs. management groups vs. landing zones", "Management groups organize subscriptions. Policy enforces rules at any level. A landing zone is a preconfigured subscription environment that combines both."],
        ["Availability zones vs. paired regions", "Zones cover a datacenter failure within a region, with synchronous options. Paired regions cover a regional disaster, usually with asynchronous replication."]
      ]
    }
  },

  labs: [
    { id: "lab-rbac", d: 0, title: "Grant one person read access to one resource group", time: "15 min", cost: "Free",
      why: "Role plus scope is the most tested idea in the identity domain. Doing it once makes the questions easy.",
      steps: [
        ["Create a resource group to work in.", "az group create --name rg-study-iam --location eastus"],
        ["Find the object ID of a test user in your tenant. Replace the sign-in name.", "az ad user show --id testuser@yourtenant.onmicrosoft.com --query id --output tsv"],
        ["Assign Reader at the resource group scope. Paste the object ID.", "az role assignment create --assignee-object-id <object-id> --assignee-principal-type User --role Reader --scope $(az group show --name rg-study-iam --query id --output tsv)"],
        ["List the assignments and confirm the scope ends in rg-study-iam.", "az role assignment list --resource-group rg-study-iam --output table"],
        ["In the portal, open the resource group, choose Access control (IAM), then Check access, and look up the user.", null]
      ],
      cleanup: "az group delete --name rg-study-iam --yes --no-wait" },
    { id: "lab-policy", d: 0, title: "Block untagged resources with Azure Policy", time: "25 min", cost: "Free",
      why: "You see a policy denial as a user would, which is how exam scenarios describe it.",
      steps: [
        ["Create a resource group.", "az group create --name rg-study-policy --location eastus"],
        ["Look up the built-in definition 'Require a tag on resources' and note the name (a GUID).", "az policy definition list --query \"[?displayName=='Require a tag on resources'].name\" --output tsv"],
        ["Assign it to the resource group, requiring a CostCenter tag. Paste the GUID.", "az policy assignment create --name require-costcenter --policy <definition-guid> --scope $(az group show --name rg-study-policy --query id --output tsv) --params '{\"tagName\":{\"value\":\"CostCenter\"}}'"],
        ["Wait a few minutes for the assignment to take effect, then try to create an untagged storage account. Expect a RequestDisallowedByPolicy error. Use your own unique name.", "az storage account create --name <uniquename> --resource-group rg-study-policy --sku Standard_LRS"],
        ["Run it again with the tag and confirm it succeeds.", "az storage account create --name <uniquename> --resource-group rg-study-policy --sku Standard_LRS --tags CostCenter=1001"]
      ],
      cleanup: "az policy assignment delete --name require-costcenter --scope $(az group show --name rg-study-policy --query id --output tsv)\naz group delete --name rg-study-policy --yes --no-wait" },
    { id: "lab-storage", d: 1, title: "Storage account: data roles, SAS and lifecycle rules", time: "40 min", cost: "A few cents",
      why: "You hit the control plane and data plane split yourself, then build a SAS you can revoke.",
      steps: [
        ["Create a resource group and a storage account. Pick a unique lowercase name.", "az group create --name rg-study-storage --location eastus\naz storage account create --name <uniquename> --resource-group rg-study-storage --sku Standard_LRS --allow-blob-public-access false"],
        ["Try to create a container with your Entra identity. As Owner without a data role, expect an authorization error.", "az storage container create --account-name <uniquename> --name invoices --auth-mode login"],
        ["Give yourself the data role, wait a minute or two, and repeat the previous step.", "az role assignment create --assignee-object-id $(az ad signed-in-user show --query id --output tsv) --assignee-principal-type User --role \"Storage Blob Data Contributor\" --scope $(az storage account show --name <uniquename> --resource-group rg-study-storage --query id --output tsv)"],
        ["Upload a small file.", "echo \"hello\" > test.txt\naz storage blob upload --account-name <uniquename> --container-name invoices --file test.txt --name test.txt --auth-mode login"],
        ["Create a stored access policy on the container, then a SAS that references it.", "az storage container policy create --account-name <uniquename> --container-name invoices --name vendor-read --permissions rl --expiry 2027-12-31T00:00Z\naz storage container generate-sas --account-name <uniquename> --name invoices --policy-name vendor-read --output tsv"],
        ["Delete the stored access policy. Any SAS that used it stops working immediately.", "az storage container policy delete --account-name <uniquename> --container-name invoices --name vendor-read"],
        ["In the portal, open the account, choose Lifecycle management, and add a rule: move to Cool after 30 days, delete after 365.", null]
      ],
      cleanup: "az group delete --name rg-study-storage --yes --no-wait" },
    { id: "lab-vm", d: 2, title: "Deploy a Linux VM and manage it without logging in", time: "30 min", cost: "Under USD 1 if deleted the same day",
      why: "Run Command, NSG rules and deallocation each appear in scenario questions.",
      steps: [
        ["Create a resource group and a small VM.", "az group create --name rg-study-vm --location eastus\naz vm create --resource-group rg-study-vm --name vm-web --image Ubuntu2204 --size Standard_B1s --admin-username azureuser --generate-ssh-keys"],
        ["Install a web server through the VM agent, with no SSH session.", "az vm run-command invoke --resource-group rg-study-vm --name vm-web --command-id RunShellScript --scripts \"sudo apt-get update && sudo apt-get install -y nginx\""],
        ["Browse to the VM's public IP. It times out because the NSG has no rule for port 80. Get the IP with this command.", "az vm show --resource-group rg-study-vm --name vm-web --show-details --query publicIps --output tsv"],
        ["Add an inbound rule for port 80, then browse again.", "az vm open-port --resource-group rg-study-vm --name vm-web --port 80 --priority 1010"],
        ["Deallocate the VM and confirm the power state reads 'VM deallocated'.", "az vm deallocate --resource-group rg-study-vm --name vm-web\naz vm get-instance-view --resource-group rg-study-vm --name vm-web --query \"instanceView.statuses[1].displayStatus\" --output tsv"]
      ],
      cleanup: "az group delete --name rg-study-vm --yes --no-wait" },
    { id: "lab-bicep", d: 2, title: "Preview and deploy a Bicep file", time: "20 min", cost: "A few cents",
      why: "The exam asks you to read templates and predict what a deployment does.",
      steps: [
        ["Create a resource group.", "az group create --name rg-study-bicep --location eastus"],
        ["Save this as main.bicep.", "param location string = resourceGroup().location\nparam namePrefix string\n\nresource st 'Microsoft.Storage/storageAccounts@2023-05-01' = {\n  name: '${namePrefix}${uniqueString(resourceGroup().id)}'\n  location: location\n  sku: { name: 'Standard_LRS' }\n  kind: 'StorageV2'\n  properties: {\n    minimumTlsVersion: 'TLS1_2'\n    allowBlobPublicAccess: false\n  }\n}\n\noutput accountName string = st.name"],
        ["Preview the deployment. Nothing changes yet. Read the output and find the resource marked for creation.", "az deployment group what-if --resource-group rg-study-bicep --template-file main.bicep --parameters namePrefix=study"],
        ["Deploy it.", "az deployment group create --resource-group rg-study-bicep --template-file main.bicep --parameters namePrefix=study"],
        ["Change the SKU in the file to Standard_GRS and run what-if again. Note that it reports a modification, not a new resource.", null]
      ],
      cleanup: "az group delete --name rg-study-bicep --yes --no-wait" },
    { id: "lab-net", d: 3, title: "Peer two virtual networks and add private DNS", time: "30 min", cost: "Free without VMs",
      why: "Peering states and DNS links are easier to remember once you have watched them change.",
      steps: [
        ["Create a resource group and two networks with address spaces that do not overlap.", "az group create --name rg-study-net --location eastus\naz network vnet create --resource-group rg-study-net --name vnet-hub --address-prefix 10.0.0.0/16 --subnet-name default --subnet-prefixes 10.0.0.0/24\naz network vnet create --resource-group rg-study-net --name vnet-spoke --address-prefix 10.1.0.0/16 --subnet-name default --subnet-prefixes 10.1.0.0/24"],
        ["Create the peering from hub to spoke, then check its state. It reads Initiated because only one side exists.", "az network vnet peering create --resource-group rg-study-net --name hub-to-spoke --vnet-name vnet-hub --remote-vnet vnet-spoke --allow-vnet-access\naz network vnet peering list --resource-group rg-study-net --vnet-name vnet-hub --output table"],
        ["Create the peering from spoke to hub and check again. Both now read Connected.", "az network vnet peering create --resource-group rg-study-net --name spoke-to-hub --vnet-name vnet-spoke --remote-vnet vnet-hub --allow-vnet-access\naz network vnet peering list --resource-group rg-study-net --vnet-name vnet-hub --output table"],
        ["Create a private DNS zone and link it to the hub with auto-registration.", "az network private-dns zone create --resource-group rg-study-net --name study.internal\naz network private-dns link vnet create --resource-group rg-study-net --name hub-link --zone-name study.internal --virtual-network vnet-hub --registration-enabled true"],
        ["Link the spoke for resolution only (no registration).", "az network private-dns link vnet create --resource-group rg-study-net --name spoke-link --zone-name study.internal --virtual-network vnet-spoke --registration-enabled false"]
      ],
      cleanup: "az group delete --name rg-study-net --yes --no-wait" },
    { id: "lab-app", d: 2, title: "Swap App Service deployment slots", time: "25 min", cost: "About USD 0.10 per hour on S1. Delete when done.",
      why: "Slots require the Standard tier, which you only notice when you try on a lower one.",
      steps: [
        ["Create a resource group and a Standard (S1) Linux plan.", "az group create --name rg-study-app --location eastus\naz appservice plan create --resource-group rg-study-app --name plan-study --sku S1 --is-linux"],
        ["List the available runtimes and pick a current Node one.", "az webapp list-runtimes --os-type linux --output table"],
        ["Create the web app with a unique name and the runtime you picked.", "az webapp create --resource-group rg-study-app --plan plan-study --name <uniquename> --runtime \"<runtime-from-list>\""],
        ["Add a staging slot.", "az webapp deployment slot create --resource-group rg-study-app --name <uniquename> --slot staging"],
        ["Give the staging slot a setting so the two differ, then swap.", "az webapp config appsettings set --resource-group rg-study-app --name <uniquename> --slot staging --settings RELEASE=v2\naz webapp deployment slot swap --resource-group rg-study-app --name <uniquename> --slot staging --target-slot production"],
        ["Confirm production now has RELEASE=v2. Swap again to roll back.", "az webapp config appsettings list --resource-group rg-study-app --name <uniquename> --query \"[?name=='RELEASE']\""]
      ],
      cleanup: "az group delete --name rg-study-app --yes --no-wait" },
    { id: "lab-monitor", d: 4, title: "Alert on CPU and trace a blocked connection", time: "25 min", cost: "Uses the VM from the VM lab",
      why: "Covers the two monitoring tasks that show up most: alert plumbing and Network Watcher.",
      steps: [
        ["Start the VM from the VM lab again (or recreate it).", "az vm start --resource-group rg-study-vm --name vm-web"],
        ["Create an action group that emails you. Use your own address.", "az monitor action-group create --resource-group rg-study-vm --name ag-oncall --short-name oncall --action email me you@example.com"],
        ["Create a metric alert on the VM that uses the action group.", "az monitor metrics alert create --resource-group rg-study-vm --name cpu-high --scopes $(az vm show --resource-group rg-study-vm --name vm-web --query id --output tsv) --condition \"avg Percentage CPU > 80\" --window-size 5m --evaluation-frequency 1m --action ag-oncall"],
        ["Ask Network Watcher whether inbound TCP 443 reaches the VM. Replace 10.0.0.4 with the VM's private IP. Expect Deny and the name of the default rule.", "az network watcher test-ip-flow --resource-group rg-study-vm --vm vm-web --direction Inbound --protocol TCP --local 10.0.0.4:443 --remote 203.0.113.10:50000"],
        ["Repeat for port 80, which you opened in the VM lab. Expect Allow and your rule's name.", "az network watcher test-ip-flow --resource-group rg-study-vm --vm vm-web --direction Inbound --protocol TCP --local 10.0.0.4:80 --remote 203.0.113.10:50000"]
      ],
      cleanup: "az group delete --name rg-study-vm --yes --no-wait" }
  ]
};
