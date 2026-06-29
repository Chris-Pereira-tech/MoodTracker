# Mood Tracker — Symfony Application

> Chris Pereira

## Description

Mood Tracker is a Symfony application that allows users to track and analyze their daily mood with color-coded orbs and optional notes, and visualize the data in the form of a calendar and charts.

## Features

### User

- **Mood Entry**: Record daily mood (clickable orb from 1 to 5) and add an optional note.
  - Send an email to the user with advice based on their mood of the day.
- **Calendar**: Monthly view of moods per day with colored orbs.
- **Statistics (Insights)**:
    - **Line Chart**: Track the evolution of mood over time (with median sampling for longer ranges).
    - **Bar Chart**: Frequency distribution of each mood level.
    - **Weekly Rhythm**: Average mood by day of week, visualised as sized and colored orbs.
    - **Periods**: Display statistics by week, month, quarter, semester, year, or all time.
- **Data Export (CSV)**: Export mood data over a selected period.

### Administrator

- **Dashboard**: Overview of users and global mood statistics.
- **Aggregated Statistics**: The same charts are available to display data from all users.
- **CRUD**: Manage "advices" and "users" in the back-office.

### Technical

- **Notifications (Symfony Notifier)**: Example of sending a mood tracking reminder email in `NotificationController`.
- **Webpack Encore**: Asset management (Chart.js for charts, custom CSS design system with Fraunces + Inter typography).
- **Test Database**: Ready with examples of moods to visualize features in the "var" folder.

## Usage

1. **Install dependencies**:
   ```bash
   composer install
   npm install
   npm run dev
   ```

2. **Start the local server**:
   ```bash
   symfony serve
   ```

3. **Use the database for testing**:
   ```bash
   Place the "data.db" file in the "var" directory
   ```

## Test Credentials

- **User**: `test@test.test` / `testtest`  
  (Already has plenty of mood data to test the calendar and charts by navigating to "Previous Month")
- **Administrator**: `admin@test.test` / `testtest`

## Example of .env
```
# In all environments, the following files are loaded if they exist,
# the latter taking precedence over the former:
#
#  * .env                contains default values for the environment variables needed by the app
#  * .env.local          uncommitted file with local overrides
#  * .env.$APP_ENV       committed environment-specific defaults
#  * .env.$APP_ENV.local uncommitted environment-specific overrides
#
# Real environment variables win over .env files.
#
# DO NOT DEFINE PRODUCTION SECRETS IN THIS FILE NOR IN ANY OTHER COMMITTED FILES.
# https://symfony.com/doc/current/configuration/secrets.html
#
# Run "composer dump-env prod" to compile .env files for production use (requires symfony/flex >=1.2).
# https://symfony.com/doc/current/best_practices.html#use-environment-variables-for-infrastructure-configuration

###> symfony/framework-bundle ###
APP_ENV=dev
APP_SECRET=
###< symfony/framework-bundle ###

###> doctrine/doctrine-bundle ###
# Format described at https://www.doctrine-project.org/projects/doctrine-dbal/en/latest/reference/configuration.html#connecting-using-a-url
# IMPORTANT: You MUST configure your server version, either here or in config/packages/doctrine.yaml
#
 DATABASE_URL="sqlite:///%kernel.project_dir%/var/data.db"
# DATABASE_URL="mysql://app:!ChangeMe!@127.0.0.1:3306/app?serverVersion=8.0.32&charset=utf8mb4"
# DATABASE_URL="mysql://app:!ChangeMe!@127.0.0.1:3306/app?serverVersion=10.11.2-MariaDB&charset=utf8mb4"
#DATABASE_URL="postgresql://app:!ChangeMe!@127.0.0.1:5432/app?serverVersion=16&charset=utf8"
###< doctrine/doctrine-bundle ###

###> symfony/messenger ###
# Choose one of the transports below
# MESSENGER_TRANSPORT_DSN=amqp://guest:guest@localhost:5672/%2f/messages
# MESSENGER_TRANSPORT_DSN=redis://localhost:6379/messages
MESSENGER_TRANSPORT_DSN=doctrine://default?auto_setup=0
###< symfony/messenger ###

###> symfony/mailer ###
MAILER_DSN=brevo+smtp://
###< symfony/mailer ###

###> symfony/brevo-mailer ###
# MAILER_DSN=brevo+api://KEY@default
# MAILER_DSN=brevo+smtp://USERNAME:PASSWORD@default
###< symfony/brevo-mailer ###
```
