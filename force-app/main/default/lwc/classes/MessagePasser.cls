public without sharing class MessagePasser {
    
    @AuraEnabled(cacheable = true)
    public static List<User> fetchAllUsers(){
        Set<Id> excludeIds = new Set<Id>{UserInfo.getUserID()};
            return [SELECT Id,Name,SmallPhotoUrl,UserRole.Name  FROM User WHERE Id NOT IN :excludeIds AND IsActive = True];
    }

    @AuraEnabled(cacheable=true)
    public static List<User> fetchUser(Id receiverid){
            return [SELECT Id, Name, UserRole.Name,SmallPhotoUrl FROM User WHERE Id =: receiverid];
    }

    @AuraEnabled
    public static List<Force_Messenger__c> pullMessages(id otherUser){
        return [
            SELECt Id,Name,Message__c,Sender_ID__c,Receiver_ID__c,Posted_Time__c,Createdby.Name 
            FROM Force_Messenger__c WHERE (Sender_ID__c =: userinfo.getuserid() AND Receiver_ID__c =: otherUser)
            OR (Sender_ID__c =:otherUser AND Receiver_ID__c =: userinfo.getuserid()) ORDER By Posted_Time__c ASC
        ];
    }

    @AuraEnabled
    public static void publisheventBus(Id msgid, Id senderid, Id receiverid){
        Message_Pool__e evtRec = new Message_Pool__e (
            Message_Id__c =  string.valueOf(msgid),
            Sender_Id__c = string.valueOf(senderid),
            Receiver_Id__c = string.valueOf(receiverid)
        );
        Database.SaveResult results = EventBus.publish(evtRec);
    }
}
