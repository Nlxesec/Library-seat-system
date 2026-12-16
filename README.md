# TeeWang – Smart Library Seat Availability System

TeeWang is a library seat availability project designed to help students check seat locations and statuses before looking for a place to study.

## Project scope

- Library area: **1st floor only**
- Home page with seat availability summary
- Interactive seat map and seat details
- Seat availability alerts
- Problem reporting page
- Thai / English language switch

## Technologies

- HTML
- CSS
- JavaScript
- ESP32
- LD2410C mmWave radar sensor
- VL53L0X time-of-flight distance sensor

## Demo data

The current website uses randomly generated sample seat data for demonstrating and testing the interface. It is **not yet connected to the ESP32 hardware or Firebase**. The displayed seat statuses should therefore be treated as demonstration data, not live library information.

## Pages

- `index.html` – Home
- `map.html` – 1st-floor seat map
- `seat.html` – Seat details
- `notifications.html` – Seat alerts
- `report.html` – Report a problem

## Run locally

Open `index.html` in a browser, or use the Live Server extension in Visual Studio Code.
