import { api, LightningElement, wire } from 'lwc';

import { NavigationMixin } from 'lightning/navigation';

import fetchUsers from '@salesforce/apex/MessagePasser.fetchAllUsers';

export default class Availableuser extends NavigationMixin(LightningElement) {

    AllUsers = [];
    @wire(fetchUsers) userList(result) {
        if (result.data) {
            this.AllUsers = result.data;
        } else if (result.error) {

        }
    }

    @api IdtoOpen;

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
    openInbox(event) {
        var IdtoOpen = event.target.name;
        console.log(IdtoOpen);
        this.dispatchEvent(new CustomEvent('openinbox', {
            detail: { IdtoOpen: IdtoOpen }
        }));
    }
}
