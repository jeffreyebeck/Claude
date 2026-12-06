// AZ-104 bank, part 2: Compute (original questions).
window.STUDY.tracks.az104.questions.push(
  { id: "104-CO-10", d: 2,
    s: "A scale set has one autoscale rule: add two instances when average CPU exceeds 70 percent. After a busy week, it is still running at its maximum instance count although CPU is at 10 percent.",
    ask: "What is missing?",
    o: [
      ["A scale-in rule", "Correct. Autoscale only does what its rules say. Without a rule to remove instances, the count never drops."],
      ["A larger VM size", "Bigger instances do not reduce the instance count."],
      ["A load balancer health probe", "Probes decide which instances receive traffic, not how many exist."],
      ["An availability set", "Scale sets do not use availability sets for scaling."]
    ], a: [0],
    tip: "Always pair a scale-out rule with a scale-in rule, with a gap between thresholds to avoid flapping." },
  { id: "104-CO-11", d: 2,
    s: "You update the image reference of a scale set that runs 20 instances behind a load balancer. The new image should reach all instances automatically, a few at a time, so the service stays up.",
    ask: "Which upgrade policy do you set?",
    o: [
      ["Manual", "You would have to upgrade each instance yourself."],
      ["Automatic", "Instances are upgraded in no particular order and may all go down together."],
      ["Rolling", "Correct. Upgrades are applied in batches with a pause between them, keeping capacity in service."],
      ["Scale-in policy: NewestVM", "A scale-in policy decides which instances are removed when scaling in."]
    ], a: [2],
    tip: "Scale set upgrade policies: Manual, Automatic, Rolling." },
  { id: "104-CO-12", d: 2,
    s: "A developer needs a small test server that is idle most of the day and busy for a few minutes during builds. Cost should be as low as possible.",
    ask: "Which VM family fits?",
    o: [
      ["B-series (burstable)", "Correct. It banks CPU credits while idle and spends them during short bursts, at a low price."],
      ["E-series (memory optimised)", "Built for large in-memory workloads and priced accordingly."],
      ["N-series (GPU)", "GPU sizes are for graphics and machine learning."],
      ["L-series (storage optimised)", "Built for high disk throughput workloads."]
    ], a: [0],
    tip: "B burstable, D general purpose, E memory, F compute, L storage, N GPU." },
  { id: "104-CO-13", d: 2,
    s: "A nightly rendering job can be interrupted and restarted at any time without harm. The team wants the cheapest compute available.",
    ask: "What do you use?",
    o: [
      ["Azure Spot Virtual Machines", "Correct. Spot uses spare capacity at a deep discount and can be evicted when Azure needs it back."],
      ["Reserved instances for three years", "Reservations suit steady, always-on usage, not occasional jobs."],
      ["Azure Dedicated Host", "A dedicated physical server costs more, not less."],
      ["Availability zones", "Zones add resilience and do not reduce price."]
    ], a: [0],
    tip: "Interruptible and cheap = Spot. Steady and predictable = reservation or savings plan." },
  { id: "104-CO-14", d: 2,
    s: "A database VM needs sub-millisecond disk latency, and the team wants to raise or lower IOPS and throughput without changing the disk size.",
    ask: "Which managed disk type do you choose?",
    o: [
      ["Standard HDD", "Suitable for backups and infrequent access, with high latency."],
      ["Standard SSD", "Fine for light workloads such as web servers, not for sub-millisecond latency."],
      ["Premium SSD", "Good production performance, but performance is tied to the disk size tier."],
      ["Ultra Disk", "Correct. It offers sub-millisecond latency, with IOPS and throughput adjustable independently of size."]
    ], a: [3],
    tip: "Performance ladder: Standard HDD, Standard SSD, Premium SSD, Premium SSD v2 and Ultra Disk." },
  { id: "104-CO-15", d: 2,
    s: "A data disk was created at 1 TB but holds only 100 GB. Finance asks you to reduce it to 256 GB.",
    ask: "How do you do it?",
    o: [
      ["Change the size in the portal while the VM is deallocated", "Managed disks can be made larger, never smaller."],
      ["Create a new 256 GB disk, copy the data, then delete the old disk", "Correct. Shrinking is not supported, so you migrate to a smaller disk."],
      ["Convert the disk to Standard HDD", "That changes the disk type, not its size."],
      ["Take a snapshot and restore it at 256 GB", "A disk created from a snapshot cannot be smaller than the snapshot source."]
    ], a: [1],
    tip: "Disks only grow." },
  { id: "104-CO-16", d: 2,
    s: "You configured one Windows VM with all company software. You now need 30 identical VMs, each with its own computer name and security identifier.",
    ask: "What do you do with the configured VM?",
    o: [
      ["Generalise it with Sysprep and capture it as an image", "Correct. Generalising removes machine-specific data so every VM created from the image is unique."],
      ["Take a snapshot of the OS disk and attach it to 30 VMs", "A disk attaches to one VM, and copies of a non-generalised disk would be duplicates of the same machine."],
      ["Clone it 30 times with the Move operation", "Move relocates a resource. It does not copy it."],
      ["Add it to an availability set", "That only affects placement."]
    ], a: [0],
    tip: "Many VMs from one template: generalise (Sysprep on Windows, waagent deprovision on Linux), then capture an image." },
  { id: "104-CO-17", d: 2,
    s: "Teams in East US, West Europe and Southeast Asia must deploy VMs from the same custom image, with new versions published over time.",
    ask: "Where do you store the image?",
    o: [
      ["In Azure Compute Gallery, replicated to the three regions", "Correct. A gallery stores image definitions and versions and replicates them to the regions you choose."],
      ["As a snapshot in East US", "A snapshot lives in one region and has no versioning."],
      ["In a blob container with public access", "This exposes the image and gives no deployment integration."],
      ["In Azure Container Registry", "That stores container images, not VM images."]
    ], a: [0],
    tip: "Share and version VM images across regions = Azure Compute Gallery." },
  { id: "104-CO-18", d: 2,
    s: "You attach a new empty managed disk to a running Windows VM. The portal shows it attached, but no new drive letter appears in File Explorer.",
    ask: "What is left to do?",
    o: [
      ["Initialise the disk and create a volume inside Windows", "Correct. Azure attaches the disk. Partitioning and formatting happen in the guest OS."],
      ["Restart the VM twice", "A restart does not partition a raw disk."],
      ["Change the disk to Premium SSD", "The disk type is unrelated to it being unformatted."],
      ["Enable boot diagnostics", "That captures boot output and screenshots."]
    ], a: [0],
    tip: "Attach in Azure, then initialise, partition and format in the OS." },
  { id: "104-CO-19", d: 2,
    s: "An application wrote its working files to the D: drive of a Windows VM. After the VM was resized, the files were gone.",
    ask: "Why?",
    o: [
      ["D: was the temporary disk, which is not persistent", "Correct. The temporary disk lives on the host and is lost on resize, redeploy or deallocation."],
      ["Resizing always formats every data disk", "Managed data disks keep their content through a resize."],
      ["The storage account failed over", "Managed disks are not affected by a storage account failover in this way."],
      ["A lifecycle policy deleted the files", "Lifecycle policies act on blobs, not on files inside a VM."]
    ], a: [0],
    tip: "Temporary disk (D: on Windows, /dev/sdb on Linux) is for page files and scratch data only." },
  { id: "104-CO-20", d: 2,
    s: "A VM became unreachable. The guest OS looks healthy in boot diagnostics, and you suspect a problem with the underlying Azure host.",
    ask: "Which action moves the VM to a different host?",
    o: [
      ["Restart", "A restart normally keeps the VM on the same host."],
      ["Redeploy", "Correct. Redeploy shuts the VM down, moves it to a new host and starts it again. Temporary disk data is lost."],
      ["Reset password", "That changes credentials inside the guest."],
      ["Capture", "Capture creates an image from the VM."]
    ], a: [1],
    tip: "Suspected host problem = Redeploy." },
  { id: "104-CO-21", d: 2,
    s: "A Linux VM stopped responding after a change to its boot configuration. SSH fails. You need to see the boot output and get an interactive console.",
    ask: "What do you use?",
    o: [
      ["Boot diagnostics and the serial console", "Correct. Boot diagnostics shows the console log and a screenshot, and the serial console gives text access that does not rely on the network."],
      ["Network Watcher next hop", "It shows routing decisions, not the VM's boot state."],
      ["Azure Bastion", "Bastion still needs a working SSH or RDP service in the guest."],
      ["Metrics explorer", "Metrics show numbers such as CPU, not console output."]
    ], a: [0],
    tip: "The serial console requires boot diagnostics to be enabled." },
  { id: "104-CO-22", d: 2,
    s: "A regulator requires that a workload's VMs run on physical servers that host no other customer's VMs.",
    ask: "What do you deploy?",
    o: [
      ["Azure Dedicated Host", "Correct. You get a physical server reserved for your subscription and place your VMs on it."],
      ["An availability set", "It spreads your VMs across shared hardware."],
      ["A proximity placement group", "It keeps VMs close together for latency, still on shared hardware."],
      ["Spot VMs", "Spot runs on shared spare capacity."]
    ], a: [0],
    tip: "Physical isolation requirement = Dedicated Host." },
  { id: "104-CO-23", d: 2,
    s: "Ten VMs are in an availability set with 2 fault domains and 5 update domains. Azure performs planned maintenance on the hosts.",
    ask: "How many of the VMs can be restarted at the same time by that maintenance?",
    o: [
      ["1", "Each update domain holds two of the ten VMs, not one."],
      ["2", "Correct. Ten VMs spread over five update domains gives two per domain, and planned maintenance takes one update domain at a time."],
      ["5", "Five would be a whole fault domain, which is about hardware failure, not planned maintenance."],
      ["10", "Preventing this is the purpose of an availability set."]
    ], a: [1],
    tip: "Update domains limit planned maintenance. Fault domains limit hardware failures." },
  { id: "104-CO-24", d: 2,
    s: "Every instance of a Windows scale set must install an internal agent when it is created, including instances added later by autoscale. You do not want to maintain a custom image.",
    ask: "What do you add to the scale set model?",
    o: [
      ["The Custom Script Extension", "Correct. As part of the model, it runs your install script on every new instance."],
      ["A resource lock", "Locks do not run anything."],
      ["A metric alert", "Alerts notify. They do not configure instances."],
      ["A public IP per instance", "Addressing does not install software."]
    ], a: [0],
    tip: "Post-deployment configuration at scale = extension in the scale set model, or a baked image." },
  { id: "104-CO-25", d: 2,
    s: "New Ubuntu VMs should create a user, install packages and write a configuration file on first boot, using a declarative file passed at creation time.",
    ask: "What do you use?",
    o: [
      ["cloud-init, supplied as custom data", "Correct. cloud-init reads the file on first boot and applies the configuration."],
      ["Sysprep", "Sysprep generalises Windows images."],
      ["Boot diagnostics", "It only records boot output."],
      ["An availability zone", "Zones concern placement."]
    ], a: [0],
    tip: "Linux first-boot configuration = cloud-init via custom data." },
  { id: "104-CO-26", d: 2,
    s: "In a Bicep file, a virtual machine resource sets its network interface with the expression nic.id, where nic is another resource in the same file.",
    ask: "What does that reference cause?",
    o: [
      ["Nothing. You must still add dependsOn or the deployment may fail", "Explicit dependsOn is only needed when no symbolic reference exists."],
      ["An implicit dependency, so the network interface is deployed first", "Correct. Bicep works out deployment order from symbolic references."],
      ["The network interface is deployed twice", "A reference never duplicates a resource."],
      ["The VM is deployed in a nested resource group", "References do not change scope."]
    ], a: [1],
    tip: "Bicep: referencing another resource's symbolic name creates the dependency for you." },
  { id: "104-CO-27", d: 2,
    s: "A parameter file for a VM deployment contains the administrator password in plain text. Security wants the password out of the file and out of source control.",
    ask: "What is the recommended change?",
    o: [
      ["Reference a Key Vault secret from the parameter file", "Correct. The deployment reads the secret at run time. The vault must be enabled for template deployment."],
      ["Move the password into a template variable", "It would still be plain text in the template."],
      ["Base64-encode the password", "Encoding is not protection. Anyone can decode it."],
      ["Put the password in a resource tag", "Tags are readable by anyone with Reader access."]
    ], a: [0],
    tip: "Secrets in deployments: secure parameters plus a Key Vault reference." },
  { id: "104-CO-28", d: 2,
    s: "A Bicep file must create a new resource group and then resources inside it, in one deployment.",
    ask: "How do you deploy it?",
    o: [
      ["Set targetScope to 'subscription' and use az deployment sub create", "Correct. Resource groups are created at subscription scope, and a module can then deploy into the new group."],
      ["Use az deployment group create against the group that does not exist yet", "A resource group deployment needs an existing group."],
      ["Use Complete mode", "Complete mode deletes unlisted resources. It does not create resource groups."],
      ["Create the group with a policy", "Policy does not create resource groups for a template."]
    ], a: [0],
    tip: "Deployment scopes: resource group, subscription, management group, tenant." },
  { id: "104-CO-29", d: 2,
    s: "You inherit a large ARM template in JSON. The team has standardised on Bicep and wants a starting point without rewriting by hand.",
    ask: "Which command helps?",
    o: [
      ["az bicep decompile", "Correct. It converts an ARM JSON template into a Bicep file that you then tidy up."],
      ["az bicep build", "Build goes the other way, from Bicep to ARM JSON."],
      ["az deployment group what-if", "What-if previews a deployment's changes."],
      ["az group export", "Export produces ARM JSON from existing resources."]
    ], a: [0],
    tip: "build: Bicep to JSON. decompile: JSON to Bicep." },
  { id: "104-CO-30", d: 2,
    s: "A Bicep file declares a diagnostics resource with the condition 'if (deployDiagnostics)'. The deployment passes deployDiagnostics as false.",
    ask: "What happens to that resource?",
    o: [
      ["It is not deployed", "Correct. A false condition skips the resource for this deployment."],
      ["The whole deployment fails", "A false condition is valid."],
      ["It is deployed, then deleted", "It is never created."],
      ["It is deployed in a disabled state", "Conditions control whether a resource is deployed, not its settings."]
    ], a: [0],
    tip: "Bicep 'if' deploys conditionally. A 'for' loop deploys several copies." },
  { id: "104-CO-31", d: 2,
    s: "Four web apps share one App Service plan. One of them has heavy CPU spikes, and the other three slow down every time.",
    ask: "What is the fix?",
    o: [
      ["Move the busy app to its own App Service plan", "Correct. Apps in a plan share the same instances, so separating it isolates the load."],
      ["Add a deployment slot to the busy app", "Slots run on the same plan and consume the same resources."],
      ["Add a custom domain", "Domains have no effect on compute."],
      ["Enable HTTPS Only", "That redirects HTTP to HTTPS."]
    ], a: [0],
    tip: "The App Service plan is the compute. Every app and slot in it shares the plan's instances." },
  { id: "104-CO-32", d: 2,
    s: "A web app on App Service must query a SQL Server VM that has only a private IP address in a virtual network.",
    ask: "Which App Service feature lets the app make that outbound call?",
    o: [
      ["Virtual network integration", "Correct. It routes the app's outbound traffic into a subnet of the virtual network."],
      ["A private endpoint for the web app", "A private endpoint handles inbound traffic to the app, not outbound calls from it."],
      ["A deployment slot", "Slots are for staging releases."],
      ["A custom domain", "Naming does not provide network reach."]
    ], a: [0],
    tip: "App Service networking: VNet integration = outbound. Private endpoint = inbound." },
  { id: "104-CO-33", d: 2,
    s: "You add the custom domain www.contoso.com to an App Service app. The portal refuses until domain ownership is proven.",
    ask: "What do you create at the DNS provider?",
    o: [
      ["A TXT record with the app's verification ID, and a CNAME to the app's default hostname", "Correct. The TXT record (asuid) proves ownership and the CNAME directs the name to the app."],
      ["An MX record", "MX records route email."],
      ["A PTR record", "PTR records are for reverse lookups."],
      ["Only an NS record", "NS records delegate a zone. They do not map a hostname to the app."]
    ], a: [0],
    tip: "Custom domain on App Service: verify with TXT, map with CNAME (or an A record for the apex)." },
  { id: "104-CO-34", d: 2,
    s: "After a slot swap, the production web app started using the staging database. Both slots have a connection string named Db with different values.",
    ask: "How do you stop the setting from moving during a swap?",
    o: [
      ["Mark the connection string as a deployment slot setting in each slot", "Correct. Slot settings stay with the slot instead of travelling with the code."],
      ["Delete the staging slot after every release", "That removes the rollback option and does not address the cause."],
      ["Scale up the plan", "Plan size has no effect on settings."],
      ["Use Complete deployment mode", "That is a template deployment option."]
    ], a: [0],
    tip: "Environment-specific values such as connection strings should be slot settings." },
  { id: "104-CO-35", d: 2,
    s: "An order-processing microservice should run from zero instances up to many, based on the number of messages waiting in a queue. The team does not want to run Kubernetes.",
    ask: "Which service fits?",
    o: [
      ["Azure Container Apps", "Correct. It scales containers on events such as queue length, down to zero, with no cluster to manage."],
      ["Azure Container Instances", "It runs containers on demand but has no built-in event-driven scaling."],
      ["Azure Kubernetes Service", "It can do this, but the team would operate the cluster."],
      ["A single virtual machine with Docker", "No automatic scaling, and you manage the OS."]
    ], a: [0],
    tip: "Scale on events, scale to zero, no cluster = Container Apps." },
  { id: "104-CO-36", d: 2,
    s: "A container in Azure Container Instances writes report files. The files vanish each time the container restarts, and they must be kept.",
    ask: "What do you add?",
    o: [
      ["An Azure Files share mounted as a volume", "Correct. Containers are stateless by default, and a mounted file share persists data outside the container."],
      ["A larger CPU allocation", "CPU does not affect persistence."],
      ["A restart policy of Never", "The data is still lost when the container group is removed."],
      ["A public IP address", "Networking does not preserve files."]
    ], a: [0],
    tip: "Persistent storage for Container Instances = Azure Files volume." },
  { id: "104-CO-37", d: 2,
    s: "Clusters in Europe and Asia pull images from one Azure Container Registry in the United States, and pulls are slow. You want the same registry name to serve images from a nearby region.",
    ask: "What do you configure, and what does it need?",
    o: [
      ["Geo-replication, which requires the Premium tier", "Correct. Replicas in other regions serve pulls locally under the same registry name."],
      ["A second registry on the Basic tier in each region", "Separate registries have different names and must be kept in step by hand."],
      ["The admin user", "That is an authentication option."],
      ["Anonymous pull", "That removes authentication and does not move data closer."]
    ], a: [0],
    tip: "Registry tiers: Basic, Standard, Premium. Geo-replication and private endpoints need Premium." }
);
