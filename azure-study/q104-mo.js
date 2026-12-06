// AZ-104 bank, part 2: Monitoring and maintenance (original questions).
window.STUDY.tracks.az104.questions.push(
  { id: "104-MO-06", d: 4,
    s: "Auditors require that records of who created, changed or deleted Azure resources are kept for two years and can be queried.",
    ask: "What do you configure?",
    o: [
      ["A diagnostic setting that sends the activity log to a Log Analytics workspace", "Correct. The activity log is kept for 90 days by default. Exporting it to a workspace allows longer retention and queries."],
      ["Nothing. The activity log is kept forever", "It is kept for 90 days."],
      ["A metric alert", "Alerts notify. They do not retain logs."],
      ["A budget", "Budgets concern cost."]
    ], a: [0],
    tip: "Keep platform logs longer or query them = diagnostic settings." },
  { id: "104-MO-07", d: 4,
    s: "Security wants a record of every secret read from a key vault, stored where it can be searched with KQL.",
    ask: "What do you enable on the key vault?",
    o: [
      ["A diagnostic setting that sends audit logs to a Log Analytics workspace", "Correct. Resource logs such as Key Vault audit events are only collected when a diagnostic setting routes them somewhere."],
      ["Soft delete", "That protects against deletion of secrets."],
      ["A resource lock", "Locks restrict management operations."],
      ["Platform metrics", "Metrics give counts and latency, not who read which secret."]
    ], a: [0],
    tip: "Resource logs are off until you add a diagnostic setting." },
  { id: "104-MO-08", d: 4,
    s: "The on-call team should be notified when more than five failed sign-in events appear in a Log Analytics workspace within ten minutes.",
    ask: "Which alert type do you create?",
    o: [
      ["Metric alert", "Metric alerts evaluate numeric platform metrics, not log records."],
      ["Log search alert", "Correct. It runs a KQL query on a schedule and fires when the result crosses a threshold."],
      ["Activity log alert", "It fires on management events such as resource deletion."],
      ["Budget alert", "It fires on spending."]
    ], a: [1],
    tip: "The condition is a query over logs = log search alert." },
  { id: "104-MO-09", d: 4,
    s: "You need the number of error events per computer for the last hour from the Event table in a Log Analytics workspace.",
    ask: "Which query returns that?",
    o: [
      ["Event | where TimeGenerated > ago(1h) | where EventLevelName == \"Error\" | summarize count() by Computer", "Correct. It filters to the last hour and to errors, then counts rows per computer."],
      ["Event | take 10", "This returns ten arbitrary rows."],
      ["Event | project Computer", "This lists the computer column for every row, with no filter or count."],
      ["Event | where TimeGenerated > ago(1h) | sort by Computer", "This sorts recent rows but does not filter to errors or count them."]
    ], a: [0],
    tip: "KQL basics: where filters, project picks columns, summarize aggregates, ago() gives relative time." },
  { id: "104-MO-10", d: 4,
    s: "Patching runs every Saturday from 02:00 to 04:00 and triggers dozens of alerts that page the on-call engineer for nothing. The alerts should still be recorded.",
    ask: "What do you configure?",
    o: [
      ["An alert processing rule that suppresses notifications on that schedule", "Correct. The alerts still fire and are logged, but action groups are not invoked during the window."],
      ["Delete the alert rules on Friday and recreate them on Sunday", "It works, but it is manual and easy to forget."],
      ["Remove the engineer from every action group", "They would then miss real alerts all week."],
      ["A resource lock on the VMs", "Locks do not affect alerting."]
    ], a: [0],
    tip: "Maintenance window noise = alert processing rule." },
  { id: "104-MO-11", d: 4,
    s: "Management wants an email whenever Microsoft reports an outage or planned maintenance that affects the services and regions your subscription uses.",
    ask: "What do you set up?",
    o: [
      ["A Service Health alert", "Correct. It notifies an action group about service issues, planned maintenance and health advisories for your services and regions."],
      ["A metric alert on every resource", "Metrics show your resources' behaviour, not Microsoft's incident reports."],
      ["Azure Advisor", "Advisor gives improvement recommendations."],
      ["A budget alert", "That concerns spending."]
    ], a: [0],
    tip: "Azure-side incidents = Service Health. One resource's status = Resource Health." },
  { id: "104-MO-12", d: 4,
    s: "Before a migration, you want to see which processes on your VMs talk to which other servers and ports, along with guest performance trends.",
    ask: "Which Azure Monitor feature provides this?",
    o: [
      ["VM insights", "Correct. It collects performance data and builds a dependency map of processes and connections."],
      ["Metrics explorer alone", "It charts platform metrics but shows no dependencies."],
      ["Cost analysis", "It shows spending."],
      ["Azure Policy compliance", "It reports on configuration rules."]
    ], a: [0],
    tip: "Dependency map plus guest performance for VMs = VM insights." },
  { id: "104-MO-13", d: 4,
    s: "A Log Analytics workspace keeps data for 30 days. Compliance requires the SecurityEvent table to be kept for one year. Other tables should stay at 30 days to control cost.",
    ask: "What do you change?",
    o: [
      ["The retention setting of the SecurityEvent table", "Correct. Retention can be set per table, overriding the workspace default."],
      ["The workspace default retention to one year", "That would keep, and bill for, every table for a year."],
      ["The pricing tier of every VM", "VM pricing does not affect log retention."],
      ["The diagnostic settings of each resource", "Those decide what is collected, not how long it is kept."]
    ], a: [0],
    tip: "Retention can be set at workspace level and overridden per table." },
  { id: "104-MO-14", d: 4,
    s: "A data disk on a production VM was corrupted. You have Azure Backup recovery points. You want only that disk as it was three days ago, to attach to a test VM. Production must not be touched.",
    ask: "Which restore option do you choose?",
    o: [
      ["Replace existing", "It overwrites the disks of the production VM."],
      ["Restore disks", "Correct. It creates managed disks from the recovery point, which you can attach wherever you like."],
      ["Create new virtual machine", "It builds a whole VM, which is more than needed."],
      ["Cross Region Restore", "That restores into the paired region for disaster scenarios."]
    ], a: [1],
    tip: "VM restore choices: create new VM, restore disks, replace existing, or recover individual files." },
  { id: "104-MO-15", d: 4,
    s: "You stopped protecting a VM and deleted its backup data yesterday. Deleting the Recovery Services vault fails with a message that it still contains backup items.",
    ask: "Why?",
    o: [
      ["The deleted backup data is in the soft-deleted state", "Correct. Soft delete keeps deleted backup data for 14 days by default, and the vault cannot be removed while it holds them."],
      ["Vaults can never be deleted", "They can, once they are empty."],
      ["The VM must be deleted first", "The VM's existence does not block vault deletion."],
      ["The vault is in a different resource group from the VM", "That is a supported arrangement and not a blocker."]
    ], a: [0],
    tip: "A vault must be empty to delete, and soft-deleted items still count." },
  { id: "104-MO-16", d: 4,
    s: "You need scheduled backups of individual Azure managed disks, independent of any VM backup.",
    ask: "Which vault type do you create?",
    o: [
      ["Recovery Services vault", "It protects Azure VMs, Azure Files, SQL in VMs and on-premises workloads."],
      ["Backup vault", "Correct. Newer workloads such as Azure Disks, Azure Blobs and Azure Database for PostgreSQL use a Backup vault."],
      ["Key vault", "It stores secrets, keys and certificates."],
      ["Storage account", "It can hold data but does not provide backup scheduling or policy."]
    ], a: [1],
    tip: "Two vault types. Recovery Services vault: VMs, Files, SQL in VM, MARS. Backup vault: disks, blobs, PostgreSQL." },
  { id: "104-MO-17", d: 4,
    s: "A Windows file server in a branch office must back up selected folders straight to Azure. There is no other backup infrastructure on site.",
    ask: "What do you install?",
    o: [
      ["The MARS agent, registered to a Recovery Services vault", "Correct. The Microsoft Azure Recovery Services agent backs up files and folders from a Windows machine directly to a vault."],
      ["The Azure Monitor Agent", "It collects logs and metrics."],
      ["The Azure File Sync agent", "It synchronises files with an Azure file share. It is not a backup with recovery points and retention."],
      ["The Custom Script Extension", "It runs scripts on Azure VMs."]
    ], a: [0],
    tip: "On-premises Windows files and folders to Azure Backup = MARS agent." },
  { id: "104-MO-18", d: 4,
    s: "With Azure Site Recovery, a three-tier application must fail over in order: database VMs first, then application VMs, then web VMs, with a script between steps.",
    ask: "What do you create?",
    o: [
      ["A recovery plan", "Correct. It groups VMs, sets the start order and can run scripts or manual actions between groups."],
      ["A backup policy", "That schedules backups and retention."],
      ["An availability set", "That affects placement, not failover order."],
      ["An alert processing rule", "That manages alert notifications."]
    ], a: [0],
    tip: "Ordered, repeatable failover of several VMs = recovery plan." },
  { id: "104-MO-19", d: 4,
    s: "A VM sends traffic for 10.2.0.0/16 to an unexpected network virtual appliance. You want to know which route applies to that destination and where it comes from.",
    ask: "Which Network Watcher tool do you use?",
    o: [
      ["Next hop", "Correct. It returns the next hop type, its address and the route table responsible for a given destination."],
      ["IP flow verify", "It tests NSG rules, not routes."],
      ["Packet capture", "It records packets but does not explain routing decisions."],
      ["Topology", "It draws resources and their connections."]
    ], a: [0],
    tip: "Wrong path = next hop. Blocked packet = IP flow verify." },
  { id: "104-MO-20", d: 4,
    s: "Security wants a visual view of which sources talk to which destinations across your virtual networks, including traffic that was denied, over the past month.",
    ask: "What do you enable?",
    o: [
      ["Flow logs with Traffic Analytics", "Correct. Flow logs record allowed and denied flows, and Traffic Analytics processes them into maps and charts."],
      ["Boot diagnostics", "That captures VM boot output."],
      ["A budget", "That tracks spending."],
      ["Service Health alerts", "Those report Azure incidents."]
    ], a: [0],
    tip: "Network traffic patterns over time = flow logs plus Traffic Analytics." }
);
