# Full-Stack Task Management Web App

A robust, full-stack task management application designed for high-flexibility and "time-blocking" capabilities. Built with React (Frontend), Node.js/Express (Backend), and PostgreSQL (Database). The application is fully containerized using Docker Compose for seamless local development and easy deployment to cloud providers like AWS EC2.

## Features
- **Master & Sub-Tasks**: Create, edit, and drill down into tasks and nested sub-tasks.
- **Deadline Validations**: Strict validation ensuring all deadlines are in the future.
- **Dynamic Views**:
  - **List View**: Includes Backlog, Planned, and Archive tabs with custom sorting logic.
  - **Weekly Calendar View**: A 7-day grid displaying tasks with deadlines.
- **Color-Coded Status**: Visual cues for Upcoming (Blue), Overdue (Red), Completed (Green), and Canceled (Gray) tasks.
- **Email Notifications**: Hourly cron job that alerts users via email when a task becomes overdue.
- **Progressive Web App (PWA)**: Installable on mobile devices with responsive design.

---

## Prerequisites

Before you begin, ensure you have the following installed on your machine:
- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)
- Git

---

## Local Setup

Running the project locally is as simple as running a single command.

1. **Clone the repository** (or navigate to the project directory):
   ```bash
   cd task_manager
   ```

2. **Configure Environment Variables**:
   Copy the example environment file and update it with your actual secrets and SMTP credentials.
   ```bash
   cp .env.example .env
   ```
   > **Note**: To receive overdue task email notifications, you must provide valid SMTP credentials (e.g., from Resend, SendGrid, or Brevo) in the `.env` file for the `backend` service.

3. **Start the Application**:
   Use Docker Compose to build and start the database, backend, and frontend containers.
   ```bash
   docker-compose up --build -d
   ```

4. **Access the Application**:
   - Frontend (React): [http://localhost:5173](http://localhost:5173)
   - Backend API (Node.js): [http://localhost:5000](http://localhost:5000)

To stop the containers, run:
```bash
docker-compose down
```

---

## Deployment to AWS EC2

This application is designed to be easily deployed to an AWS EC2 instance. Follow these steps to get your app live.

### 1. Provision an EC2 Instance
- Log in to your AWS Management Console.
- Launch a new EC2 instance (Ubuntu 22.04 LTS or 24.04 LTS is recommended).
- Ensure your Security Group allows inbound traffic on:
  - Port `22` (SSH)
  - Port `80` (HTTP)
  - Port `443` (HTTPS)
  - Port `5173` (Frontend App)
  - Port `5000` (Backend API)

### 2. Connect to Your Instance
SSH into your newly created EC2 instance:
```bash
ssh -i /path/to/your-key.pem ubuntu@<your-ec2-public-ip>
```

### 3. Install Docker & Docker Compose
Run the following commands on your EC2 instance to install Docker:
```bash
# Update packages
sudo apt update && sudo apt upgrade -y

# Install Docker
sudo apt install docker.io -y
sudo systemctl start docker
sudo systemctl enable docker

# Add your user to the docker group (optional, prevents needing sudo for docker commands)
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo apt install docker-compose -y
```
*(You may need to log out and log back in for the `usermod` changes to take effect).*

### 4. Transfer Project Files
You can clone your repository directly onto the EC2 instance using Git:
```bash
git clone <your-repository-url>
cd task_manager
```
Alternatively, if your code is only local, you can use `scp` or `rsync` from your local machine to copy the files to the EC2 instance.

### 5. Configure Production Environment Variables
Create your `.env` file on the server with production-ready secrets:
```bash
cp .env.example .env
nano .env
```
Ensure you set a strong `JWT_SECRET`, secure `POSTGRES_PASSWORD`, and valid `SMTP_*` credentials.

### 6. Start the Production Server
Run Docker Compose in detached mode:
```bash
sudo docker-compose up --build -d
```

### 7. Access Your Live App
Your application is now live! Open your browser and navigate to:
```
http://<your-ec2-public-ip>:5173
```

> **Pro-Tip for Production**: For a true production setup, it is highly recommended to set up an **Nginx Reverse Proxy** on your EC2 instance to route traffic from Port 80/443 to your frontend (5173) and backend (5000), and use **Certbot (Let's Encrypt)** to secure your application with SSL/HTTPS.
