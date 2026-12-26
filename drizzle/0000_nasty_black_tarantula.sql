CREATE TABLE `gari_guests` (
	`scope` text NOT NULL,
	`guest` text NOT NULL,
	`settings` text NOT NULL,
	`changed` integer NOT NULL,
	PRIMARY KEY(`scope`, `guest`)
);
--> statement-breakpoint
CREATE TABLE `gari_reminders` (
	`scope` text NOT NULL,
	`guest` text NOT NULL,
	`due` text NOT NULL,
	`occasion` text NOT NULL,
	`kind` text NOT NULL,
	`state` text NOT NULL,
	PRIMARY KEY(`scope`, `guest`, `due`, `occasion`, `kind`)
);
--> statement-breakpoint
CREATE TABLE `gari_visits` (
	`scope` text NOT NULL,
	`guest` text NOT NULL,
	`day` text NOT NULL,
	`channel` text NOT NULL,
	`status` text NOT NULL,
	`party` integer NOT NULL,
	`slot` text NOT NULL,
	PRIMARY KEY(`scope`, `guest`, `day`)
);
