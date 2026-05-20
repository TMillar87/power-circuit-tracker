# Data Sources and Assumptions

## Public sources used to shape the starter model

1. Spanish Fork downloadable GIS data page
   - The City publishes downloadable GIS layers including boundary, addresses, buildings, parks, trails, and other planning/general layers.
   - The page says data is maintained in State Plane NAD83, Utah Central Zone, US Survey Feet and updated nightly.

2. Spanish Fork Power & Light standards/studies page
   - Public entry point to the Power and Light Master Plan, construction standards, cost-of-service study, and tree guide.

3. Spanish Fork Electrical Master Plan public search result
   - Search result snippet indicates fourteen circuits distribute power throughout Spanish Fork City.
   - The PDF should be reviewed directly by authorized staff before using any details operationally.

4. Spanish Fork safety page
   - The City states Spanish Fork Electrical Division does not have power lines higher than 50,000 volts on its system, while other higher-voltage systems run through city limits.
   - The page emphasizes the City's Fifteen-Foot Circle of Safety.

5. PacifiCorp Spanish Fork to Mercer transmission project page
   - Describes a new 45-mile 345 kV line between Spanish Fork Substation in Mapleton and Mercer Substation in Eagle Mountain.
   - This external transmission context is included only as regional awareness, not as a City distribution model.

## Explicit assumptions in the seed model

- The app uses 14 synthetic distribution feeders named SF-01 through SF-14.
- Distribution voltage is modeled at 12.47 kV for sandbox use.
- Substations are represented as generic North and South source proxies.
- Device IDs, ties, loads, and coordinates are fictional.
- Circuit capacity and load values are fictional.
- The topology is not suitable for operating the real system.

## How to replace sandbox data with utility-owned data

1. Export approved feeder, device, and asset data from the utility GIS or asset system.
2. Convert geometry into nodes and edges.
3. Map switches, fuses, reclosers, sectionalizers, and breakers to `Device` records.
4. Assign normal state from engineering/operations records.
5. Assign current state only through approved operating workflow.
6. Run test scenarios in a non-production environment.
7. Require operations review before go-live.
