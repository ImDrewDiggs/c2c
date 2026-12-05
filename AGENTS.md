# GPS architecture
- GPS storage keeps one row per employee, with a unique employee_id index matching the recording function's upsert; preserve this invariant to prevent failed pings.
- Employee markers determine the map viewport independently of viewer permission; missing viewer coordinates must never be replaced by a fake location marker.
- Employee GPS uploads and work-session checks have periodic fallbacks in addition to browser watches and realtime subscriptions, so stationary devices and reconnects remain visible.
- GPS markers use semantic CSS tokens and Leaflet vector markers, avoiding external marker-image dependencies.