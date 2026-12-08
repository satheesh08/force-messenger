# Force Messenger

Force Messenger is a simple internal messaging interface for Salesforce users. It lets a user select another active user, view the conversation between them, and send a message. New-message events are used to notify the open component to refresh the conversation.

## Built with

- Lightning Web Components (LWC)
- Apex
- Lightning Data Service (`createRecord`)
- Salesforce Platform Events (`lightning/empApi`)

## How it works

1. `availableuser` displays active Salesforce users, excluding the logged-in user.
2. Selecting **Message** opens that user's conversation in `messagePool`.
3. `messagePool` creates a `Force_Messenger__c` record for each outgoing message.
4. After the record is created, Apex publishes a `Message_Pool__e` event containing the message, sender, and receiver IDs.
5. Components subscribed to `/event/Message_Pool__e` check whether the event involves the logged-in user and refresh the conversation.
6. Apex retrieves messages in both directions between the logged-in user and the selected user, ordered by `Posted_Time__c` ascending.

The Platform Event carries record and user IDs; the message text is read from the message record.

## Main components

| Component | Responsibility |
|---|---|
| `availableuser` | Lists active users and dispatches the `openinbox` event when a user is selected. |
| `messagePool` | Handles user selection, conversation display, message creation, date formatting, and Platform Event subscription. |
| `MessagePasser` | Retrieves users and conversation records, and publishes `Message_Pool__e` events. |
| `Message_Pool__e` | High-volume Platform Event used to signal that a message record has been created. |

## Required Salesforce metadata

The repository uses `Force_Messenger__c`, but its object and field metadata are not included in this repository. Create the object and the following fields in the target org before deploying/running the components:

- `Message__c` — message text (the component limits input to 255 characters)
- `Sender_ID__c` — sender's Salesforce User ID
- `Receiver_ID__c` — recipient's Salesforce User ID
- `Posted_Time__c` — message timestamp, compatible with the ISO timestamp written by the component

The included `Message_Pool__e` event has these text fields:

- `Message_Id__c`
- `Sender_Id__c`
- `Receiver_Id__c`

The event is configured as **High Volume** and **Publish After Commit**.

## Deployment notes

1. Create the `Force_Messenger__c` object and required fields listed above.
2. Deploy the contents of `force-app/main/default` to a Salesforce org.
3. Ensure the users have the required object, field, Apex class, and Platform Event access for the operations performed by the components.
4. Add the `messagePool` component to a Lightning App, Record, or Home page. The component metadata exposes these three targets.
5. Open the page as two different active users to exercise the messaging flow.

This repository does not include a Salesforce project configuration file, package manifest, permission sets, profiles, or automated tests. Deployment and runtime behaviour have not been validated against a Salesforce org as part of this README.

## Current scope and limitations

- The user list includes all active users except the current user; it is not restricted by role or another audience rule.
- Conversations are one-to-one and are loaded from `Force_Messenger__c` when a user is selected or a relevant event is received.
- The component subscribes to the Platform Event when it connects. Subscription cleanup and explicit event error handling are not implemented in the current code.
- The current Apex class is declared `without sharing`. Review record access and CRUD/FLS enforcement before using this in a production org.
- The code logs some errors to the browser console but does not provide complete user-facing error or publish-failure handling.
- No read receipts, typing indicators, attachments, group conversations, message editing, or message deletion are implemented in the included source.

## Source layout

```text
force-app/
└── main/default/
    ├── classes/
    │   └── MessagePasser.cls
    ├── lwc/
    │   ├── availableuser/
    │   └── messagePool/
    └── objects/
        └── Message_Pool__e/
```
Logged in as me.
<img width="451" height="280" alt="image" src="https://github.com/user-attachments/assets/eec256f0-29d9-4356-a066-0c53bab4d5cb" />

Logged in as Sadie
<img width="452" height="280" alt="image" src="https://github.com/user-attachments/assets/29f623c0-8ad1-499e-b89c-10585e252856" />


