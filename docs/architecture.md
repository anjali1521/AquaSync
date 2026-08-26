# Architecture

This document outlines the planned architecture for AquaSync.

## A) Mock Data Phase
```text
Simulator → MQTT → Backend → MongoDB → React
```

During the mock-data phase, the simulator will generate fake sensor readings that match the same data structure expected from the real hardware. This allows the backend, database, and frontend to be developed before physical deployment.

## B) Hardware Phase
```text
ESP8266 + YF-S201 → MQTT → Backend → MongoDB → React
```

In the hardware phase, the simulator will be replaced by the real ESP8266 and YF-S201 sensor. The data structure should remain consistent so the backend and frontend do not require redesign when switching from mock data to real sensor data.

## Design Principle
The simulator and the ESP8266 should eventually send data using the same payload structure. This keeps the architecture modular and reduces system rework during the transition from testing to real deployment.
