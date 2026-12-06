// AZ-104 bank, part 2: Virtual networking (original questions).
window.STUDY.tracks.az104.questions.push(
  { id: "104-NW-09", d: 3,
    s: "A new subnet must hold 10 virtual machines. You want the smallest address range that fits.",
    ask: "Which prefix do you choose?",
    o: [
      ["/29", "A /29 has 8 addresses. Azure reserves 5, leaving 3."],
      ["/28", "Correct. A /28 has 16 addresses. Azure reserves 5 in every subnet, leaving 11."],
      ["/27", "It fits, with 27 usable addresses, but it is not the smallest."],
      ["/30", "A /30 has 4 addresses, fewer than Azure reserves."]
    ], a: [1],
    tip: "Usable addresses = subnet size minus 5 (network, gateway, two DNS, broadcast)." },
  { id: "104-NW-10", d: 3,
    s: "You add a second address range to vnet-hub, which is peered with vnet-spoke. Resources in the new range cannot be reached from the spoke.",
    ask: "What do you do?",
    o: [
      ["Sync the peering", "Correct. After an address space change, the peering must be synchronised so the other side learns the new range."],
      ["Restart every VM in the spoke", "VMs do not hold the peering's address information."],
      ["Create a NAT gateway", "NAT gateway is for outbound internet traffic."],
      ["Add a public IP to each VM", "Peered traffic uses private addresses."]
    ], a: [0],
    tip: "Changed the address space of a peered network? Sync the peering." },
  { id: "104-NW-11", d: 3,
    s: "Two virtual networks were both created with the address space 10.0.0.0/16. A project now needs them peered.",
    ask: "What happens when you try?",
    o: [
      ["The peering is created, and Azure translates addresses automatically", "Peering never translates addresses."],
      ["The peering fails because the address spaces overlap", "Correct. One network must be re-addressed first."],
      ["The peering works for half of the range", "Overlap is rejected outright."],
      ["The peering works only if both are in the same region", "Region makes no difference to the overlap rule."]
    ], a: [1],
    tip: "Plan address spaces so nothing overlaps: other networks, on-premises and future peers." },
  { id: "104-NW-12", d: 3,
    s: "An NSG has an inbound rule at priority 100 that denies TCP 22 from any source, and a rule at priority 200 that allows TCP 22 from the admin subnet.",
    ask: "Can an admin connect over SSH?",
    o: [
      ["Yes, allow rules beat deny rules", "There is no allow-over-deny precedence."],
      ["No, the rule with the lower priority number is evaluated first and matches", "Correct. Processing stops at the first match, which is the deny at 100."],
      ["Yes, the more specific source wins", "Specificity is not considered, only priority."],
      ["Yes, after five minutes", "Rule order does not change over time."]
    ], a: [1],
    tip: "NSG rules: lowest number first, first match wins." },
  { id: "104-NW-13", d: 3,
    s: "VMs in a locked-down subnet may send outbound traffic only to Azure Storage. Storage IP ranges change regularly and you do not want to maintain a list.",
    ask: "What do you use as the destination in the NSG rule?",
    o: [
      ["The Storage service tag", "Correct. A service tag represents a service's address prefixes and Microsoft keeps it current."],
      ["A list of IP ranges copied from a download", "It works until the ranges change."],
      ["The storage account's name", "NSG rules do not accept hostnames."],
      ["An application security group", "Those group your own VMs' network interfaces, not Azure services."]
    ], a: [0],
    tip: "Azure service as source or destination in an NSG = service tag." },
  { id: "104-NW-14", d: 3,
    s: "Web and database servers share one subnet, and servers are added often. NSG rules should say 'web servers may reach database servers on 1433' without listing IP addresses.",
    ask: "What do you use?",
    o: [
      ["Application security groups", "Correct. You put network interfaces into named groups and use those groups as source and destination."],
      ["Service tags", "Service tags represent Azure services, not your own servers."],
      ["A route table", "Routes direct traffic. They do not permit or block it."],
      ["Availability sets", "Those concern placement on hardware."]
    ], a: [0],
    tip: "Group your own VMs by role in NSG rules = application security groups." },
  { id: "104-NW-15", d: 3,
    s: "A virtual network has a web subnet and a database subnet, each with its own NSG containing only the default rules. Security assumes the subnets are isolated from each other.",
    ask: "Is that assumption right?",
    o: [
      ["Yes, subnets are isolated by default", "They are not. Routing between subnets is automatic."],
      ["No, the default AllowVnetInBound rule permits traffic between subnets", "Correct. Isolation needs explicit deny rules with a higher priority than the defaults."],
      ["Yes, as long as no peering exists", "Peering concerns other networks, not subnets of the same one."],
      ["No, but only ICMP is allowed", "The default rule allows all protocols within the virtual network."]
    ], a: [1],
    tip: "Default NSG rules allow all traffic inside the virtual network and from the Azure load balancer." },
  { id: "104-NW-16", d: 3,
    s: "You deploy a VM with a Standard SKU public IP address and no NSG on its subnet or network interface. Nothing can connect to it from the internet.",
    ask: "Why?",
    o: [
      ["Standard public IPs are closed to inbound traffic until an NSG allows it", "Correct. Standard SKU is secure by default and needs an NSG rule to permit inbound traffic."],
      ["Standard public IPs only work with load balancers", "They can be attached directly to a VM's network interface."],
      ["The address needs 24 hours to activate", "Public IPs work as soon as they are assigned."],
      ["Standard public IPs are dynamic and have not been assigned yet", "Standard SKU addresses are always static."]
    ], a: [0],
    tip: "Standard public IP: static, zone-capable, and inbound closed without an NSG." },
  { id: "104-NW-17", d: 3,
    s: "A VM acts as the DNS server for other machines. After it was deallocated for maintenance and started again, clients could not find it.",
    ask: "What do you change?",
    o: [
      ["Set the network interface's private IP allocation to Static", "Correct. A dynamic private address can change after deallocation. Static keeps it fixed."],
      ["Attach a second network interface", "The second interface would also be dynamic by default."],
      ["Move the VM to another subnet", "That changes the address again."],
      ["Enable accelerated networking", "That affects throughput, not addressing."]
    ], a: [0],
    tip: "Servers that others point at by IP need a static private address." },
  { id: "104-NW-18", d: 3,
    s: "VMs sit behind an internal Standard load balancer and have no public IPs. They cannot download operating system updates from the internet.",
    ask: "What is the recommended way to give them outbound access?",
    o: [
      ["A NAT gateway on the subnet", "Correct. It provides scalable outbound connectivity for the whole subnet through its own public IP."],
      ["A second internal load balancer", "Internal load balancers have no path to the internet."],
      ["A private DNS zone", "Name resolution does not provide connectivity."],
      ["A service endpoint", "Service endpoints reach specific Azure services, not the internet."]
    ], a: [0],
    tip: "Outbound internet for private VMs: NAT gateway (preferred), outbound rules, or a firewall." },
  { id: "104-NW-19", d: 3,
    s: "After a hardening change to the NSG, every backend VM behind a load balancer shows as unhealthy and receives no traffic. The application itself is running.",
    ask: "What did the change most likely block?",
    o: [
      ["Health probes from the AzureLoadBalancer service tag", "Correct. Probes come from 168.63.129.16. If the NSG blocks them, the load balancer marks instances as down."],
      ["Outbound DNS", "DNS does not decide backend health."],
      ["Traffic from the management group", "Management groups are not a network source."],
      ["The public IP's idle timeout", "That setting is on the load balancer, not in the NSG."]
    ], a: [0],
    tip: "Never block the AzureLoadBalancer tag when a load balancer is in front." },
  { id: "104-NW-20", d: 3,
    s: "A legacy application keeps session data in memory on each server. Behind the load balancer, users are logged out whenever a request lands on a different server.",
    ask: "What do you configure on the load balancing rule?",
    o: [
      ["Session persistence set to Client IP", "Correct. Requests from the same client address are sent to the same backend instance."],
      ["A shorter health probe interval", "Probing more often does not keep a client on one server."],
      ["Floating IP", "That is for specific clustering scenarios such as SQL availability groups."],
      ["An additional frontend IP", "More frontends do not create affinity."]
    ], a: [0],
    tip: "Sticky sessions on Azure Load Balancer = session persistence (source IP affinity)." },
  { id: "104-NW-21", d: 3,
    s: "Three VMs share one public load balancer. Administrators must be able to reach a specific VM over RDP by connecting to the load balancer's address on ports 50001, 50002 and 50003.",
    ask: "What do you create?",
    o: [
      ["Inbound NAT rules", "Correct. Each rule forwards one frontend port to a port on one specific backend VM."],
      ["A load balancing rule on port 3389", "That would spread RDP connections across all three VMs."],
      ["Outbound rules", "Those govern connections leaving the VMs."],
      ["A health probe on port 3389", "Probes test health. They forward nothing."]
    ], a: [0],
    tip: "Load balancing rule = distribute. Inbound NAT rule = forward to one VM." },
  { id: "104-NW-22", d: 3,
    s: "Web servers must distribute requests across four application servers in a private subnet. The application tier must not be reachable from the internet.",
    ask: "Which do you deploy between the tiers?",
    o: [
      ["An internal load balancer", "Correct. Its frontend is a private IP address inside the virtual network."],
      ["A public load balancer", "Its frontend is a public IP, which exposes the tier."],
      ["Traffic Manager", "It routes by public DNS between public endpoints."],
      ["A NAT gateway", "It handles outbound connections only."]
    ], a: [0],
    tip: "Private frontend = internal load balancer." },
  { id: "104-NW-23", d: 3,
    s: "You created a public DNS zone for contoso.com in Azure DNS and added records. Internet users still get answers from the old DNS host.",
    ask: "What is missing?",
    o: [
      ["Updating the NS records at the domain registrar to the Azure DNS name servers", "Correct. Until the domain is delegated, the internet does not ask Azure DNS."],
      ["A virtual network link", "Links apply to private DNS zones."],
      ["A lower TTL on the A records", "TTL does not matter while queries go elsewhere."],
      ["A private endpoint for the zone", "Public zones do not use private endpoints."]
    ], a: [0],
    tip: "Hosting a zone in Azure DNS needs delegation at the registrar." },
  { id: "104-NW-24", d: 3,
    s: "The name contoso.com, with no 'www', must point to an Azure public IP address resource and keep working if that resource's address changes.",
    ask: "Which record do you create in Azure DNS?",
    o: [
      ["A CNAME record at the zone apex", "DNS standards do not allow a CNAME at the apex."],
      ["An alias A record that targets the public IP resource", "Correct. Alias records are allowed at the apex and follow the target resource's address automatically."],
      ["An MX record", "MX is for mail routing."],
      ["A TXT record", "TXT holds text such as verification strings."]
    ], a: [1],
    tip: "Zone apex pointing at an Azure resource = alias record." },
  { id: "104-NW-25", d: 3,
    s: "You change a virtual network's DNS servers from Azure-provided to two custom DNS servers. Existing VMs still use the old setting.",
    ask: "What do you do?",
    o: [
      ["Restart the VMs", "Correct. VMs pick up DNS server settings when the address lease renews, which a restart forces."],
      ["Delete and recreate the virtual network", "That is unnecessary and destructive."],
      ["Wait for the next policy evaluation", "Policy has nothing to do with DNS settings."],
      ["Recreate the peerings", "Peerings do not carry DNS server settings to VMs."]
    ], a: [0],
    tip: "DNS server change on a virtual network applies to a VM after restart or lease renewal." },
  { id: "104-NW-26", d: 3,
    s: "You are building a site-to-site VPN to the head office. Azure needs an object that holds the public IP of the office VPN device and the office's address ranges.",
    ask: "Which resource is that?",
    o: [
      ["Virtual network gateway", "That is the Azure end of the tunnel."],
      ["Local network gateway", "Correct. It represents the on-premises device and the on-premises prefixes."],
      ["NAT gateway", "It provides outbound internet access."],
      ["Application gateway", "It is a web load balancer."]
    ], a: [1],
    tip: "Site-to-site parts: GatewaySubnet, virtual network gateway, local network gateway, connection." },
  { id: "104-NW-27", d: 3,
    s: "Remote employees connect to Azure with point-to-site VPN. You peer a new virtual network to the hub and enable gateway transit. Clients cannot reach the new network.",
    ask: "What do the employees need to do?",
    o: [
      ["Download and install the VPN client configuration again", "Correct. Point-to-site clients receive routes from the configuration package, which must be regenerated after topology changes."],
      ["Nothing. Routes update automatically within an hour", "Clients without dynamic route updates keep their old routes."],
      ["Use site-to-site VPN from their laptops", "Site-to-site connects networks through a VPN device, not individual laptops."],
      ["Request a public IP for each laptop", "Client addresses come from the VPN address pool."]
    ], a: [0],
    tip: "Point-to-site = individual devices. After network changes, reissue the client package." },
  { id: "104-NW-28", d: 3,
    s: "You created a private endpoint for a storage account. From a VM in the same virtual network, the account's blob hostname still resolves to a public IP address.",
    ask: "What is missing?",
    o: [
      ["A private DNS zone for privatelink.blob.core.windows.net linked to the virtual network", "Correct. The zone holds the record that maps the account name to the endpoint's private IP."],
      ["A service endpoint on the subnet", "Service endpoints do not change name resolution."],
      ["A NAT gateway", "It is for outbound internet traffic."],
      ["A new access key", "Keys are unrelated to DNS."]
    ], a: [0],
    tip: "Private endpoint = private IP plus private DNS. Without the DNS zone, clients still go to the public address." },
  { id: "104-NW-29", d: 3,
    s: "Servers may reach the internet only for names under windowsupdate.com. All other outbound web traffic must be blocked, across several virtual networks, from one place.",
    ask: "What do you deploy?",
    o: [
      ["Azure Firewall with an application rule", "Correct. Application rules filter outbound traffic by fully qualified domain name, centrally."],
      ["An NSG rule with the hostname as destination", "NSGs work on IP addresses, ports and service tags, not hostnames."],
      ["A private DNS zone", "DNS zones resolve names. They do not filter traffic."],
      ["A service endpoint", "Service endpoints reach Azure services, not internet hostnames."]
    ], a: [0],
    tip: "Filter by domain name = Azure Firewall. Filter by IP and port = NSG." }
);
