# AquaSync

## Project Name
AquaSync: IoT-Based Smart Water Flow Monitoring & Pump Management System

## Short Project Description
AquaSync is a final-year IoT project focused on smart water flow monitoring and pump management. The system is designed to collect water-flow data, track pump activity, and provide useful operational visibility for efficient water usage.

## Problem Statement
Manual monitoring of water systems often leads to wasted water, delayed fault detection, lack of visibility into pump operations, and inefficient resource usage. There is a need for a low-cost, scalable, and automated monitoring system that can track flow, monitor pump status, and support better decision-making.

## Proposed Solution
AquaSync will use sensor data, MQTT communication, a Node.js backend, MongoDB storage, and a React frontend to provide a complete monitoring and control workflow. The system will be developed in stages to support early mock testing before real hardware is integrated.

## Main Features We Plan to Implement
- Real-time water-flow monitoring
- Current flow-rate display
- Pump status tracking
- Water usage reporting
- Historical data viewing
- Alert and status notifications
- Pump ON/OFF control
- Data storage for readings and system events

## Technology Stack
- Frontend: React
- Backend: Node.js
- Database: MongoDB
- Communication: MQTT
- IoT hardware: ESP8266 + YF-S201 flow sensor
- Hardware control: Relay module + mini DC water pump

## High-Level Architecture
```text
ESP8266 + YF-S201
    ↓
MQTT
    ↓
Node.js Backend
    ↓
MongoDB
    ↓
React Frontend
```

## Development Phases
### Phase 1: Repository Setup
The project is currently in the repository/setup phase. This stage focuses on organizing the repository, defining the team structure, and preparing the GitHub workflow.

### Phase 2: Mock Data Development
The software will be developed using mock or simulated sensor data because hardware is not available yet. This allows the full system architecture to be validated before real hardware is introduced.

### Phase 3: Real Hardware Integration
The ESP8266 and YF-S201 sensor will eventually replace the simulator. The rest of the architecture should remain the same.

## Team Structure
- Team Leader: final coordination, GitHub management, code review, and integration oversight
- Backend + MQTT: server-side logic and communication flow
- Frontend + Dashboard: React interface and user experience
- MongoDB + Data/Analytics: storage design and data handling
- IoT + Simulator + Hardware: sensor simulation and hardware integration

## Current Project Status
Currently the project is in the repository/setup phase. Mock data will be used before hardware integration.
