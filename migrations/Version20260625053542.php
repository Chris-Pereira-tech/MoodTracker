<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260625053542 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TEMPORARY TABLE __temp__mood_entry AS SELECT id, user_id, date, mood, note FROM mood_entry');
        $this->addSql('DROP TABLE mood_entry');
        $this->addSql('CREATE TABLE mood_entry (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, user_id INTEGER NOT NULL, date DATE NOT NULL, mood INTEGER NOT NULL, note CLOB DEFAULT NULL, CONSTRAINT FK_22A0A36DA76ED395 FOREIGN KEY (user_id) REFERENCES user (id) ON UPDATE NO ACTION ON DELETE NO ACTION NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql('INSERT INTO mood_entry (id, user_id, date, mood, note) SELECT id, user_id, date, mood, note FROM __temp__mood_entry');
        $this->addSql('DROP TABLE __temp__mood_entry');
        $this->addSql('CREATE INDEX IDX_22A0A36DA76ED395 ON mood_entry (user_id)');
    }

    public function down(Schema $schema): void
    {
        // WARNING: This rollback recreates note as NOT NULL. It will fail if any
        // rows contain a NULL note — which is expected after this migration ships.
        $this->addSql('CREATE TEMPORARY TABLE __temp__mood_entry AS SELECT id, user_id, date, mood, note FROM mood_entry');
        $this->addSql('DROP TABLE mood_entry');
        $this->addSql('CREATE TABLE mood_entry (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, user_id INTEGER NOT NULL, date DATE NOT NULL, mood INTEGER NOT NULL, note CLOB NOT NULL, CONSTRAINT FK_22A0A36DA76ED395 FOREIGN KEY (user_id) REFERENCES "user" (id) NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql('INSERT INTO mood_entry (id, user_id, date, mood, note) SELECT id, user_id, date, mood, note FROM __temp__mood_entry');
        $this->addSql('DROP TABLE __temp__mood_entry');
        $this->addSql('CREATE INDEX IDX_22A0A36DA76ED395 ON mood_entry (user_id)');
    }
}
