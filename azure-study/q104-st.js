// AZ-104 bank, part 2: Storage (original questions).
window.STUDY.tracks.az104.questions.push(
  { id: "104-ST-09", d: 1,
    s: "To save money, a script moved 2 TB of blobs to the Cool tier. Ten days later the project was cancelled and the blobs were deleted. The invoice shows an unexpected storage charge.",
    ask: "What is the charge?",
    o: [
      ["An early deletion charge, because Cool has a 30-day minimum", "Correct. Blobs deleted or moved out of Cool before 30 days are billed for the remaining days."],
      ["A penalty for deleting more than 1 TB at once", "There is no size-based deletion penalty."],
      ["A rehydration fee", "Rehydration applies to the Archive tier only."],
      ["A geo-replication fee", "Replication cost depends on the redundancy option, not on deletions."]
    ], a: [0],
    tip: "Minimum retention: Cool 30 days, Cold 90, Archive 180. Leaving early is billed." },
  { id: "104-ST-10", d: 1,
    s: "An application overwrote a contract PDF in a blob container with a corrupted file. The previous content must be recoverable whenever this happens, without restoring a whole backup.",
    ask: "Which feature do you enable?",
    o: [
      ["Blob versioning", "Correct. Every overwrite keeps the previous content as a version that you can read or promote back."],
      ["Geo-redundant storage", "The corrupted file would simply be replicated to the second region."],
      ["A CanNotDelete lock", "Locks protect the account resource, not blob content."],
      ["A lifecycle rule", "Lifecycle rules tier or delete data. They do not keep earlier content."]
    ], a: [0],
    tip: "Overwrites = versioning. Deletions = soft delete. Enable both for data protection." },
  { id: "104-ST-11", d: 1,
    s: "A junior admin deleted an entire blob container yesterday. Blob soft delete was enabled, but the blobs do not appear anywhere.",
    ask: "Which setting would have allowed recovery of the container?",
    o: [
      ["Container soft delete", "Correct. Blob soft delete protects individual blobs. Deleting a whole container is covered by the separate container soft delete setting."],
      ["A longer blob soft delete retention", "Retention length is not the issue. The container itself is gone."],
      ["The Cool access tier", "Tiers affect cost, not recoverability."],
      ["Hierarchical namespace", "That enables Data Lake features and has no bearing on recovery."]
    ], a: [0],
    tip: "Three separate protections: blob soft delete, container soft delete, versioning." },
  { id: "104-ST-12", d: 1,
    s: "Users of an Azure file share sometimes overwrite documents. They want to restore an earlier copy themselves from Windows File Explorer.",
    ask: "What do you configure?",
    o: [
      ["Share snapshots", "Correct. Snapshots of the share appear under Previous Versions in File Explorer for self-service restore."],
      ["Blob versioning", "Versioning is a Blob storage feature and does not apply to file shares."],
      ["Object replication", "It copies blobs between accounts."],
      ["A larger share quota", "Quota controls size, not history."]
    ], a: [0],
    tip: "File share point-in-time copies = share snapshots, which Azure Backup can schedule." },
  { id: "104-ST-13", d: 1,
    s: "A database application needs an SMB file share on SSD storage with consistently low latency. You try to create the share in an existing general-purpose v2 account and cannot find a premium option.",
    ask: "What do you need?",
    o: [
      ["A new storage account of the premium file shares (FileStorage) kind", "Correct. Premium file shares live in a dedicated account kind, and an existing standard account cannot be converted."],
      ["To change the account's access tier to Hot", "Hot is still standard HDD-based storage."],
      ["To change redundancy to GRS", "Redundancy does not affect the media or latency."],
      ["To enable large file shares", "That raises capacity limits on standard shares. It does not provide SSD."]
    ], a: [0],
    tip: "Performance tier (standard or premium) is chosen at account creation and cannot be changed." },
  { id: "104-ST-14", d: 1, multi: 2,
    s: "Employees should mount an Azure file share with their on-premises Active Directory accounts. Access to folders must follow the existing NTFS permissions.",
    ask: "Which two things do you configure?",
    o: [
      ["Identity-based authentication with Active Directory Domain Services on the storage account", "Correct. This lets the account authenticate users with their domain credentials."],
      ["Share-level permissions using the Storage File Data SMB Share roles", "Correct. A share-level role admits the user to the share, and NTFS permissions then control folders and files."],
      ["A SAS token for each employee", "SAS tokens do not carry user identity or NTFS permissions over SMB."],
      ["Anonymous access on the share", "File shares do not support anonymous SMB access."]
    ], a: [0, 1],
    tip: "Azure Files identity access has two layers: share-level RBAC, then NTFS permissions." },
  { id: "104-ST-15", d: 1,
    s: "An employee can mount an Azure file share from a virtual machine in Azure. From their home network, the same command times out.",
    ask: "What is the most likely cause?",
    o: [
      ["Their internet provider blocks outbound TCP port 445", "Correct. SMB uses port 445, which many providers block. A VPN to Azure or a private endpoint avoids the problem."],
      ["File shares can only be mounted from Azure", "They can be mounted from anywhere that can reach port 445."],
      ["The storage account key expired", "Account keys do not expire, and the mount works from the Azure VM."],
      ["The share quota is full", "A full share blocks writes. It does not cause a mount timeout."]
    ], a: [0],
    tip: "SMB mount fails only from outside Azure: think port 445." },
  { id: "104-ST-16", d: 1,
    s: "You set a storage account's public network access to 'Enabled from selected virtual networks and IP addresses' and added the app subnet. Now you cannot browse containers from your office PC in the portal.",
    ask: "What do you add?",
    o: [
      ["Your office's public IP address to the storage firewall", "Correct. Portal data access comes from your browser's public IP, which must be allowed."],
      ["Yourself as Owner of the account", "The block is at the network layer, not authorization."],
      ["A second access key", "Keys do not bypass the firewall."],
      ["A lifecycle management rule", "Lifecycle rules do not affect access."]
    ], a: [0],
    tip: "The storage firewall filters by network before any credential is checked." },
  { id: "104-ST-17", d: 1,
    s: "You want to allow the subnet snet-app through a storage account's firewall. The portal says the subnet is not ready to be added.",
    ask: "What must be enabled on the subnet?",
    o: [
      ["A service endpoint for Microsoft.Storage", "Correct. A virtual network rule on a storage account requires the storage service endpoint on that subnet."],
      ["A NAT gateway", "NAT gateway handles outbound internet connections."],
      ["A route table", "Routes change paths. They are not what the storage firewall checks."],
      ["Subnet delegation to Microsoft.Web", "Delegation hands a subnet to a specific service and is unrelated here."]
    ], a: [0],
    tip: "Virtual network rule on a PaaS firewall = service endpoint on the subnet first." },
  { id: "104-ST-18", d: 1, multi: 2,
    s: "Blobs written to an account in West Europe must be copied automatically to an account in North Europe. You choose object replication.",
    ask: "Which two prerequisites apply?",
    o: [
      ["Blob versioning enabled on both accounts", "Correct. Object replication requires versioning on the source and the destination."],
      ["Change feed enabled on the source account", "Correct. The change feed is how replication tracks what to copy."],
      ["Both accounts in the same region", "Object replication works across regions. That is its usual purpose."],
      ["Hierarchical namespace enabled on both accounts", "Object replication does not require it."]
    ], a: [0, 1],
    tip: "Object replication: versioning on both sides, change feed on the source, block blobs only." },
  { id: "104-ST-19", d: 1,
    s: "An image service serves millions of small blobs and needs high transaction rates with consistently low latency. Cost per gigabyte is secondary.",
    ask: "Which storage account do you create?",
    o: [
      ["Standard general-purpose v2", "It suits most workloads but uses HDD-based storage with higher, more variable latency."],
      ["Premium block blobs", "Correct. SSD-backed block blob storage for high transaction rates and low, consistent latency."],
      ["Premium page blobs", "Page blobs are for random read and write workloads such as unmanaged VM disks."],
      ["Premium file shares", "That is for SMB and NFS shares, not blob workloads."]
    ], a: [1],
    tip: "Premium accounts are specialised: block blobs, page blobs or file shares." },
  { id: "104-ST-20", d: 1,
    s: "A GRS storage account's primary region is down. You start a customer-managed (unplanned) failover and the secondary region becomes the new primary.",
    ask: "Which redundancy does the account have right after the failover?",
    o: [
      ["GRS, with the regions swapped", "Geo-replication is not re-established automatically after an unplanned failover."],
      ["LRS in the new primary region", "Correct. The account becomes locally redundant until you turn geo-redundancy back on."],
      ["ZRS in the new primary region", "Failover does not create zone redundancy."],
      ["RA-GZRS", "Nothing upgrades the redundancy during failover."]
    ], a: [1],
    tip: "After an unplanned failover the account is LRS. Re-enable GRS to be protected again." },
  { id: "104-ST-21", d: 1,
    s: "Two applications use a storage account's access keys. Security requires key rotation every 90 days with no outage.",
    ask: "Why does every storage account have two keys?",
    o: [
      ["One key is for reading and the other for writing", "Both keys grant the same full access."],
      ["So applications can use one key while you regenerate the other", "Correct. Switch apps to the second key, regenerate the first, and alternate at each rotation."],
      ["One key per region for geo-redundant accounts", "Keys are not tied to regions."],
      ["The second key is a backup that Microsoft holds", "Both keys are yours and both are active."]
    ], a: [1],
    tip: "Rotation without downtime: move to key2, regenerate key1, repeat next time the other way." },
  { id: "104-ST-22", d: 1,
    s: "Security wants every request to a storage account to be authorized with Microsoft Entra ID. Account keys and anything signed with them must stop working.",
    ask: "What do you configure?",
    o: [
      ["Disable 'Allow storage account key access'", "Correct. Shared Key authorization is rejected, including account and service SAS tokens. User delegation SAS still works because it is signed with Entra credentials."],
      ["Regenerate both keys every day", "Keys would still work between rotations."],
      ["Enable soft delete", "Soft delete concerns data recovery."],
      ["Set the minimum TLS version to 1.2", "TLS protects transport. It does not change how requests are authorized."]
    ], a: [0],
    tip: "Entra-only storage: disable shared key access and grant data roles." },
  { id: "104-ST-23", d: 1,
    s: "A partner needs to download blobs for three days. Your policy forbids using storage account keys to sign anything.",
    ask: "Which kind of SAS do you issue?",
    o: [
      ["Account SAS", "It is signed with the account key."],
      ["Service SAS", "It is also signed with the account key."],
      ["User delegation SAS", "Correct. It is signed with a key obtained through Microsoft Entra credentials and can be valid for up to seven days."],
      ["A stored access policy by itself", "A stored access policy defines constraints. It is not a token."]
    ], a: [2],
    tip: "No account key involved = user delegation SAS. Blob and Data Lake storage only." },
  { id: "104-ST-24", d: 1,
    s: "You generate a SAS with the start time set to 'now' and send it to a colleague. They get an authorization error for the first few minutes, then it works.",
    ask: "What explains this?",
    o: [
      ["Clock differences between machines made the SAS not yet valid", "Correct. Set the start time about 15 minutes in the past, or leave it out, to allow for clock skew."],
      ["SAS tokens need time to replicate across regions", "A SAS is validated from its signature. Nothing is replicated."],
      ["The colleague's role assignment was still propagating", "A SAS does not depend on the user's role."],
      ["The storage firewall was warming up", "Firewall rules do not behave this way."]
    ], a: [0],
    tip: "SAS start time: omit it or backdate it." },
  { id: "104-ST-25", d: 1,
    s: "A folder on a server must mirror a blob container every night. Files removed from the folder should also be removed from the container.",
    ask: "Which AzCopy command fits?",
    o: [
      ["azcopy copy with the recursive option", "Copy uploads files but never removes blobs that no longer exist at the source."],
      ["azcopy sync with delete-destination set to true", "Correct. Sync compares both sides, transfers what changed and can delete destination items missing from the source."],
      ["azcopy make", "Make creates a container or share."],
      ["azcopy list", "List only shows contents."]
    ], a: [1],
    tip: "copy = transfer. sync = make the destination match, optionally deleting extras." },
  { id: "104-ST-26", d: 1,
    s: "One storage account holds data for three customers, each in its own container. Each customer's data must be encrypted with a different key.",
    ask: "What do you use?",
    o: [
      ["Encryption scopes", "Correct. A scope has its own key and can be applied to a container or an individual blob."],
      ["Three access tiers", "Tiers concern cost and access frequency."],
      ["Three SAS tokens", "SAS controls access, not the encryption key."],
      ["Three lifecycle rules", "Lifecycle rules move or delete data."]
    ], a: [0],
    tip: "Different keys inside one account = encryption scopes." },
  { id: "104-ST-27", d: 1,
    s: "A compliance standard demands two layers of encryption at rest. Your existing account uses standard service-side encryption only, and the infrastructure encryption option is greyed out.",
    ask: "What do you do?",
    o: [
      ["Create a new storage account with infrastructure encryption enabled and migrate the data", "Correct. Infrastructure (double) encryption can only be chosen when the account is created."],
      ["Enable it under the account's Encryption settings", "It cannot be turned on after creation."],
      ["Switch redundancy to GZRS", "Redundancy adds copies, not an encryption layer."],
      ["Move the blobs to the Archive tier", "Tiering does not change encryption."]
    ], a: [0],
    tip: "Decided at creation only: performance tier, account kind and infrastructure encryption." },
  { id: "104-ST-28", d: 1, multi: 2,
    s: "You are setting up Azure File Sync for a Windows file server. The Storage Sync Service and the Azure file share already exist.",
    ask: "Which two steps remain?",
    o: [
      ["Install the Azure File Sync agent on the server and register it", "Correct. The agent performs the sync, and registration creates trust with the Storage Sync Service."],
      ["Create a sync group with a cloud endpoint and a server endpoint", "Correct. The sync group links the file share to a folder path on the registered server."],
      ["Enable NFS on the storage account", "File Sync works with SMB shares on Windows Server."],
      ["Order an Azure Data Box", "Data Box is for offline bulk transfer and is optional, not a setup step."]
    ], a: [0, 1],
    tip: "File Sync parts: Storage Sync Service, registered server, sync group, cloud endpoint, server endpoint." }
);
