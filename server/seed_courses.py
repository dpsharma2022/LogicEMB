import os
import re
from dotenv import load_dotenv
from sqlalchemy import create_engine, text

load_dotenv()
engine = create_engine(os.getenv('DATABASE_URL'))

COURSES = [
    {
        "title": "PCB Design Masterclass: From Zero to 4-Layer Board",
        "slug": "pcb-design-masterclass",
        "description": "Master professional PCB design using KiCad 8. This comprehensive course takes you from understanding basic electronics to designing, reviewing, and manufacturing 4-layer PCBs used in real products. Learn schematic capture, component selection, layout best practices, DRC, signal integrity, and how to submit Gerber files to a fab house.",
        "chapters": [
            {
                "title": "Getting Started with PCB Design",
                "order": 1,
                "lessons": [
                    ("What is a PCB and Why It Matters", "https://www.youtube.com/watch?v=H9pGbLJknDk", 8),
                    ("Installing KiCad 8 on Windows, Mac and Linux", "https://www.youtube.com/watch?v=vaCVh2SAZY4", 12),
                    ("KiCad Interface Overview and Navigation", "https://www.youtube.com/watch?v=aVUqaB0IMh4", 15),
                    ("Understanding the PCB Design Workflow", None, 10),
                ]
            },
            {
                "title": "Schematic Capture",
                "order": 2,
                "lessons": [
                    ("Creating a New Project and Schematic", "https://www.youtube.com/watch?v=14_jh3nLSsU", 18),
                    ("Adding and Connecting Components", "https://www.youtube.com/watch?v=14_jh3nLSsU", 20),
                    ("Power Symbols, Net Labels and Hierarchical Sheets", None, 16),
                    ("Running ERC (Electrical Rules Check)", None, 12),
                    ("Annotating and Generating BOM", None, 14),
                ]
            },
            {
                "title": "PCB Layout Fundamentals",
                "order": 3,
                "lessons": [
                    ("Importing Netlist and Setting Up Board Outline", "https://www.youtube.com/watch?v=aVUqaB0IMh4", 15),
                    ("Component Placement Strategies", None, 20),
                    ("Manual Routing: Traces, Vias and Clearances", "https://www.youtube.com/watch?v=14_jh3nLSsU", 25),
                    ("Fill Zones and Ground Planes", None, 18),
                    ("Running DRC (Design Rule Check)", None, 10),
                ]
            },
            {
                "title": "Advanced Topics and Manufacturing",
                "order": 4,
                "lessons": [
                    ("Introduction to 4-Layer Stackup", None, 20),
                    ("High-Speed PCB Design Rules", "https://www.youtube.com/watch?v=H9pGbLJknDk", 22),
                    ("Generating Gerber Files and Drill Files", None, 15),
                    ("Submitting to JLCPCB Step by Step", "https://www.youtube.com/watch?v=vaCVh2SAZY4", 18),
                    ("SMD Soldering and Board Bring-Up", None, 20),
                ]
            },
        ]
    },
    {
        "title": "Embedded Systems with STM32: Bare Metal to RTOS",
        "slug": "embedded-systems-stm32",
        "description": "Build real-world embedded firmware using STM32 microcontrollers. This course covers bare-metal C programming, peripheral drivers (GPIO, UART, SPI, I2C, ADC, PWM, Timers), interrupt handling, DMA, low-power modes, and finally FreeRTOS for concurrent applications. You will program an STM32F4 from scratch without HAL abstractions first, then learn when and how to use HAL and CubeMX.",
        "chapters": [
            {
                "title": "STM32 Architecture and Toolchain Setup",
                "order": 1,
                "lessons": [
                    ("STM32 Family Overview and Choosing the Right MCU", "https://www.youtube.com/watch?v=hyZS2p1tW-g", 15),
                    ("Setting Up VS Code + ARM GCC + OpenOCD", "https://www.youtube.com/watch?v=PxQw5_7yI8Q", 20),
                    ("Understanding the STM32 Reference Manual", None, 12),
                    ("First Bare-Metal Blink: GPIO Without HAL", "https://www.youtube.com/watch?v=hyZS2p1tW-g", 25),
                ]
            },
            {
                "title": "Core Peripherals",
                "order": 2,
                "lessons": [
                    ("GPIO Input, Output and Alternate Functions", None, 20),
                    ("UART Communication Polling and Interrupt Mode", "https://www.youtube.com/watch?v=PxQw5_7yI8Q", 28),
                    ("SPI: Reading a Sensor at High Speed", None, 25),
                    ("I2C: Interfacing with MPU6050 Accelerometer", "https://www.youtube.com/watch?v=hyZS2p1tW-g", 30),
                    ("ADC: Reading Analog Sensors and Calibration", None, 22),
                    ("PWM: Motor Control and LED Dimming", None, 20),
                ]
            },
            {
                "title": "Interrupts, DMA and Low Power",
                "order": 3,
                "lessons": [
                    ("NVIC and Interrupt Priority Configuration", None, 18),
                    ("External Interrupts and EXTI Lines", None, 15),
                    ("DMA: Moving Data Without CPU Overhead", "https://www.youtube.com/watch?v=PxQw5_7yI8Q", 25),
                    ("Low-Power Modes: Sleep, Stop and Standby", None, 20),
                    ("RTC and Wakeup from Standby", None, 18),
                ]
            },
            {
                "title": "FreeRTOS on STM32",
                "order": 4,
                "lessons": [
                    ("Introduction to RTOS Concepts", "https://www.youtube.com/watch?v=hyZS2p1tW-g", 20),
                    ("Creating Tasks and Understanding the Scheduler", None, 22),
                    ("Queues, Semaphores and Mutexes", None, 25),
                    ("Real Project: Multi-Sensor Data Logger with FreeRTOS", None, 35),
                    ("STM32CubeMX and HAL When to Use Them", None, 15),
                ]
            },
        ]
    },
    {
        "title": "Python for Hardware Engineers: Automation and IoT",
        "slug": "python-hardware-engineers",
        "description": "Learn Python specifically for electronics and hardware engineering use cases. This course covers serial communication with microcontrollers, automated testing with PyTest, instrument control using PyVISA, IoT sensor dashboards with MQTT and Flask, data analysis with NumPy and Matplotlib, and scripting for automated workflows. No prior Python experience required.",
        "chapters": [
            {
                "title": "Python Fundamentals for Engineers",
                "order": 1,
                "lessons": [
                    ("Why Python for Hardware Engineers", "https://www.youtube.com/watch?v=rfscVS0vtbw", 10),
                    ("Python Data Types, Loops and Functions", "https://www.youtube.com/watch?v=rfscVS0vtbw", 25),
                    ("Working with Files and CSV Data", None, 18),
                    ("Virtual Environments and pip", None, 12),
                ]
            },
            {
                "title": "Serial Communication and Hardware Interfaces",
                "order": 2,
                "lessons": [
                    ("PySerial: Reading UART Data from Microcontrollers", "https://www.youtube.com/watch?v=AHr94RtMj1A", 22),
                    ("Parsing Sensor Protocols NMEA Modbus Custom", None, 20),
                    ("USB HID: Communicating with Custom Devices", None, 18),
                    ("Raspberry Pi GPIO with gpiozero", "https://www.youtube.com/watch?v=rfscVS0vtbw", 25),
                ]
            },
            {
                "title": "Test Automation and Instrument Control",
                "order": 3,
                "lessons": [
                    ("Writing Hardware Tests with PyTest", None, 20),
                    ("PyVISA: Controlling Oscilloscopes and Power Supplies", "https://www.youtube.com/watch?v=AHr94RtMj1A", 25),
                    ("Automated Production Test Fixture Design", None, 28),
                    ("Generating Test Reports with Python", None, 15),
                ]
            },
            {
                "title": "IoT Dashboards and Data Analysis",
                "order": 4,
                "lessons": [
                    ("MQTT Protocol and Mosquitto Broker Setup", "https://www.youtube.com/watch?v=AHr94RtMj1A", 20),
                    ("Publishing Sensor Data from ESP32 to Python", None, 22),
                    ("Building a Live Dashboard with Flask and Chart.js", None, 30),
                    ("NumPy and Matplotlib for Signal Analysis", "https://www.youtube.com/watch?v=rfscVS0vtbw", 25),
                    ("Exporting Data to Excel with OpenPyXL", None, 15),
                ]
            },
        ]
    },
    {
        "title": "Electronics Fundamentals: Circuits, Components and Design",
        "slug": "electronics-fundamentals",
        "description": "A complete foundation in electronics engineering. Covers Ohms Law, Kirchhoffs Laws, resistors, capacitors, inductors, diodes, transistors (BJT and MOSFET), op-amps, filters, power supplies, oscillators, and digital logic. Every concept is explained with practical examples and bench measurements, not just theory. Perfect for beginners starting their electronics journey.",
        "chapters": [
            {
                "title": "Circuit Theory Basics",
                "order": 1,
                "lessons": [
                    ("Voltage, Current and Resistance: The Foundation", "https://www.youtube.com/watch?v=X4EQ6ePeFUQ", 15),
                    ("Ohms Law and Power Calculations", "https://www.youtube.com/watch?v=X4EQ6ePeFUQ", 18),
                    ("Kirchhoffs Voltage and Current Laws", None, 20),
                    ("Series and Parallel Circuits", None, 15),
                    ("Using a Multimeter and Oscilloscope", "https://www.youtube.com/watch?v=SLkPtbrGeWw", 22),
                ]
            },
            {
                "title": "Passive Components",
                "order": 2,
                "lessons": [
                    ("Resistors: Types, Tolerances and Applications", None, 18),
                    ("Capacitors: Electrolytic, Ceramic and Film", "https://www.youtube.com/watch?v=X4EQ6ePeFUQ", 22),
                    ("Inductors and Transformers", None, 20),
                    ("RC and RL Circuits: Time Constants and Filters", None, 25),
                ]
            },
            {
                "title": "Semiconductors and Active Components",
                "order": 3,
                "lessons": [
                    ("Diodes: Rectifiers, Zener and LEDs", "https://www.youtube.com/watch?v=SLkPtbrGeWw", 22),
                    ("BJT Transistors: Amplifiers and Switches", None, 28),
                    ("MOSFET: N-Channel and P-Channel Operation", "https://www.youtube.com/watch?v=X4EQ6ePeFUQ", 25),
                    ("Op-Amps: Comparators, Amplifiers and Filters", None, 30),
                ]
            },
            {
                "title": "Power Supplies and Practical Design",
                "order": 4,
                "lessons": [
                    ("Linear Regulators: 7805 and LDOs", None, 18),
                    ("Buck and Boost Converters: SMPS Fundamentals", "https://www.youtube.com/watch?v=SLkPtbrGeWw", 25),
                    ("Decoupling and Bypass Capacitors", None, 15),
                    ("Practical Power Supply Design for MCU Projects", None, 22),
                ]
            },
        ]
    },
]

with engine.connect() as conn:
    # Clear existing seeded courses if any
    conn.execute(text("DELETE FROM lessons WHERE chapter_id IN (SELECT id FROM chapters WHERE course_id IN (SELECT id FROM courses WHERE instructor_id=2))"))
    conn.execute(text("DELETE FROM chapters WHERE course_id IN (SELECT id FROM courses WHERE instructor_id=2)"))
    conn.execute(text("DELETE FROM courses WHERE instructor_id=2"))
    conn.commit()

    for course_data in COURSES:
        result = conn.execute(text("""
            INSERT INTO courses (title, slug, description, price, is_published, instructor_id, thumbnail_url, created_at, updated_at)
            VALUES (:title, :slug, :desc, 0, true, 2, null, now(), now())
            RETURNING id
        """), {"title": course_data["title"], "slug": course_data["slug"], "desc": course_data["description"]})
        course_id = result.fetchone()[0]
        print(f"Course ID={course_id}: {course_data['title']}")

        for chapter_data in course_data["chapters"]:
            ch_result = conn.execute(text("""
                INSERT INTO chapters (course_id, title, description, "order", is_published, created_at)
                VALUES (:cid, :title, null, :order, true, now())
                RETURNING id
            """), {"cid": course_id, "title": chapter_data["title"], "order": chapter_data["order"]})
            chapter_id = ch_result.fetchone()[0]

            for idx, lesson in enumerate(chapter_data["lessons"]):
                l_title, l_video, l_duration = lesson
                conn.execute(text("""
                    INSERT INTO lessons (chapter_id, title, content, video_url, duration_minutes, "order", is_free_preview, is_published, created_at)
                    VALUES (:chid, :title, null, :video, :dur, :ord, :preview, true, now())
                """), {
                    "chid": chapter_id,
                    "title": l_title,
                    "video": l_video,
                    "dur": l_duration,
                    "ord": idx + 1,
                    "preview": idx == 0,
                })
            print(f"  Ch{chapter_data['order']}: {chapter_data['title']} — {len(chapter_data['lessons'])} lessons")

    conn.commit()
    print("\n--- All courses seeded! ---")
    rows = conn.execute(text("SELECT id, title FROM courses ORDER BY id")).fetchall()
    for r in rows:
        print(f"  ID={r[0]}: {r[1]}")
