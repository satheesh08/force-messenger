import { LightningElement, wire } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

import fetchUser from '@salesforce/apex/MessagePasser.fetchUser';
import publisheventBus from '@salesforce/apex/MessagePasser.publisheventBus';
import pullMessages from '@salesforce/apex/MessagePasser.pullMessages';

import Id from '@salesforce/user/Id';

import { createRecord } from 'lightning/uiRecordApi';

import { subscribe, unsubscribe, onError } from 'lightning/empApi';

export default class MessagePool extends NavigationMixin(LightningElement) {
    myId = Id;
    userAvailable = [];
    inboxMsg = [];
    postedOn = ''
    outgoingMsg = '';

    showAllUsers = true;
    selectedID;

    subscription = null;
    channelName = '/event/Message_Pool__e';

    connectedCallback() {
        this.subscribeToBus();
    }

    BackToAvailaUser() {
        this[NavigationMixin.Navigate]({
            type: 'standard__app',
            attributes: {
                appTarget: 'c__Force_Messenger',
            }
        });
    }

    handleOpenInbox(event) {
        this.selectedID = event.detail.IdtoOpen;
        this.refreshMessage();
        this.showAllUsers = false;
    }

    refreshMessage() {

        fetchUser({ receiverid: this.selectedID }).then(result => {
            console.dir(result);
            this.userAvailable = result;
            pullMessages({ otherUser: this.selectedID }).then(result => {
                console.log('Message Pulled');
                console.dir(result);
                this.inboxMsg = result.map(message => ({
                    ...message, senderName: message.CreatedBy.Id === this.myId ? 'You' : message.CreatedBy.Name, formattedDate: this.formatdateTime(message.Posted_Time__c)
                }));
            }).catch(error => {
                console.error('Error while pulling the data');
            })
        }).catch(error => {

        })
    }

    formatdateTime(isodate) {
        return new Intl.DateTimeFormat('en-US', {
            month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
        }).format(new Date(isodate));
    }

    subscribeToBus() {
        const messageCallback = (response) => {
            const payload = response.data.payload;
            console.log('received from the Evt' + JSON.stringify(payload));
            const sender_id = payload.Sender_Id__c;
            const receiver_id = payload.Receiver_Id__c;

            if (this.myId === sender_id || this.myId === receiver_id) {
                console.log('Relevant message received');
                const msg_id = payload.Message_Id__c;
                this.refreshMessage();
            }
        };

        subscribe(this.channelName, -1, messageCallback).then(response => {
            this.subscription = response;
            console.log('Subscribed successfully' + response);
        }).catch(error => {
            console.log('Subscription error');
        })
    }

    messageChange(event) {
        if (event.detail.value != '') {
            this.outgoingMsg = event.detail.value;
        }
    }

    send() {
        if (!this.outgoingMsg) return;

        const monthNames = ["January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"];
        var currentdate = new Date();
        var datetime = (monthNames[currentdate.getMonth()]) + "/"
            + currentdate.getDate() + "/"
            + currentdate.getFullYear() + "," + ""
            + currentdate.getHours() + ":"
            + currentdate.getMinutes() + ":"
            + currentdate.getSeconds();
        this.postedOn = datetime;

        var fields = {
            'Message__c': this.outgoingMsg, 'Receiver_ID__c': this.userAvailable[0].Id, 'Sender_ID__c': this.myId,
            'Posted_Time__c': new Date().toISOString()
        };
        var objRecordInput = { 'apiName': 'Force_Messenger__c', fields };
        createRecord(objRecordInput).then(response => {
            console.log(response);
            this.template.querySelector('lightning-input').value = '';
            const messageId = response.Id;
            return publisheventBus({ msgid: messageId, senderid: this.myId, receiverid: this.userAvailable[0].Id }).then(() => {
                console.log('Event Published');
            }).catch(error => {
                console.log(error);
            })
        }).catch(error => {
        });
    }

    NavigateToPeople(event) {
        const NameClicked = event.target.name;
        console.log(NameClicked);
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: {
                objectApiName: 'User',
                actionName: 'view',
                recordId: NameClicked
            },
        });
    }

}
