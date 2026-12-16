import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text

load_dotenv()
engine = create_engine(os.getenv('DATABASE_URL'))

JOBS = [
    {
        "title": "Full Stack Developer (Next.js + FastAPI)",
        "department": "Engineering",
        "location": "Remote (India)",
        "type": "Full-Time",
        "experience": "2–4 years",
        "salary_range": "₹8–18 LPA",
        "description": "We are looking for a passionate Full Stack Developer to build and scale the LogicEMB learning platform. You will work on the Next.js frontend and FastAPI backend, implement new features, improve performance, and ensure a world-class user experience for 50K+ learners.",
        "requirements": "- 2+ years experience with React / Next.js\n- Experience with Python (FastAPI or Django)\n- PostgreSQL and REST API design\n- Understanding of authentication (JWT, OAuth)\n- Git, CI/CD basics\n- Bonus: experience with embedded systems or electronics content",
        "responsibilities": "- Build and maintain Next.js frontend features\n- Develop FastAPI backend endpoints\n- Design and optimize PostgreSQL database schemas\n- Implement authentication, payment, and content delivery flows\n- Write clean, well-documented code\n- Collaborate with the content team on course platform features",
        "is_active": True,
    },
    {
        "title": "Embedded Systems Content Engineer",
        "department": "Content & Education",
        "location": "Remote (India)",
        "type": "Full-Time",
        "experience": "3–6 years",
        "salary_range": "₹10–20 LPA",
        "description": "Create high-quality, bench-tested embedded systems courses and tutorials for LogicEMB. You will design curriculum, write technical articles, record video lessons, and build real hardware projects that learners can replicate. Your content will reach engineers across India and globally.",
        "requirements": "- Strong knowledge of STM32, ESP32, or similar ARM MCUs\n- Proficiency in Embedded C and bare-metal programming\n- Experience with UART, SPI, I2C, ADC, PWM, Timers, DMA\n- Familiarity with FreeRTOS or other RTOS\n- Ability to explain complex concepts simply\n- Bonus: PCB design experience (KiCad or Altium)",
        "responsibilities": "- Design and develop embedded systems courses end-to-end\n- Write technical tutorials with working code examples\n- Record and edit video lessons\n- Build and test hardware projects for course content\n- Review and maintain existing course content\n- Engage with student questions and community",
        "is_active": True,
    },
    {
        "title": "PCB Design Engineer & Instructor",
        "department": "Content & Education",
        "location": "Remote / Hybrid (Bengaluru)",
        "type": "Full-Time",
        "experience": "2–5 years",
        "salary_range": "₹8–16 LPA",
        "description": "Join LogicEMB as a PCB Design Engineer and Instructor. Design real PCBs for our lab projects, create comprehensive KiCad courses, and help thousands of engineers master professional PCB design. You will bridge the gap between theory and production-ready hardware.",
        "requirements": "- 2+ years professional PCB design experience\n- Proficiency in KiCad 7/8 (Altium or Eagle also acceptable)\n- Knowledge of IPC-2221 design rules\n- Experience with 2–4 layer board design\n- Signal integrity and EMC basics\n- Ability to create and explain design documentation",
        "responsibilities": "- Design PCBs for LogicEMB lab hardware projects\n- Create comprehensive PCB design courses in KiCad\n- Write detailed tutorials on schematic capture and layout\n- Conduct design reviews and feedback sessions\n- Maintain and update course content as tools evolve\n- Build community around PCB design topics",
        "is_active": True,
    },
    {
        "title": "DevOps & Infrastructure Engineer",
        "department": "Engineering",
        "location": "Remote (India)",
        "type": "Full-Time",
        "experience": "2–4 years",
        "salary_range": "₹10–20 LPA",
        "description": "Own the infrastructure and deployment pipeline for LogicEMB. You will manage our cloud services, set up CI/CD pipelines, ensure high availability, monitor performance, and help us scale to support 100K+ concurrent learners.",
        "requirements": "- Experience with Docker and containerization\n- CI/CD with GitHub Actions or similar\n- Cloud experience (AWS, GCP, or Azure)\n- PostgreSQL administration basics\n- Monitoring and logging (Prometheus, Grafana, or similar)\n- Security best practices",
        "responsibilities": "- Manage cloud infrastructure and deployments\n- Set up and maintain CI/CD pipelines\n- Monitor system performance and uptime\n- Optimize database queries and server performance\n- Implement security best practices\n- Plan and execute infrastructure scaling",
        "is_active": True,
    },
    {
        "title": "Technical Content Writer (Electronics & Programming)",
        "department": "Content & Education",
        "location": "Remote (India)",
        "type": "Part-Time / Freelance",
        "experience": "1–3 years",
        "salary_range": "₹3–8 LPA",
        "description": "Write clear, accurate, and engaging technical articles and documentation for LogicEMB. Topics include embedded systems, PCB design, Python, C/C++, electronics fundamentals, and IoT. Your writing will help thousands of engineers learn faster.",
        "requirements": "- Strong technical writing skills in English\n- Background in electronics, embedded systems, or programming\n- Ability to explain complex topics clearly\n- Familiarity with Markdown and code formatting\n- Attention to detail and accuracy\n- Bonus: experience with microcontrollers or PCB design",
        "responsibilities": "- Write 4–8 technical tutorials per month\n- Research and fact-check all technical content\n- Create code examples and circuit diagrams\n- Edit and review content from other contributors\n- Maintain a consistent voice and quality standard\n- Update existing content as technologies evolve",
        "is_active": True,
    },
]

with engine.connect() as conn:
    # Clear existing jobs
    conn.execute(text("DELETE FROM job_applications"))
    conn.execute(text("DELETE FROM job_postings"))
    conn.commit()

    for job in JOBS:
        conn.execute(text("""
            INSERT INTO job_postings
                (title, department, location, type, experience, salary_range,
                 description, requirements, responsibilities, is_active, created_at, updated_at)
            VALUES
                (:title, :dept, :loc, :type, :exp, :sal,
                 :desc, :req, :resp, :active, now(), now())
        """), {
            "title": job["title"],
            "dept": job["department"],
            "loc": job["location"],
            "type": job["type"],
            "exp": job["experience"],
            "sal": job["salary_range"],
            "desc": job["description"],
            "req": job["requirements"],
            "resp": job["responsibilities"],
            "active": job["is_active"],
        })

    conn.commit()
    rows = conn.execute(text("SELECT id, title FROM job_postings ORDER BY id")).fetchall()
    print(f"\n{len(rows)} jobs added:")
    for r in rows:
        print(f"  ID={r[0]}: {r[1]}")
