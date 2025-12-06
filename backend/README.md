## Getting Started
1. Clone respository
2. Run COMPLETE_CSCI201_Project_Database in MySQL
3. Create a Dynamic Web Project in Eclipse
4. Copy servlets folder into src/main/java
5. copy the jar files in jar_files into src/main/webapp/WEB-INF/lib
6. add .jar files into the build path of the project 


# Shibboleth SSO Setup Guide

A guide for setting up Shibboleth Single Sign-On (SSO) authentication with Apache httpd and Tomcat on macOS using Homebrew.

---

## Table of Contents

1. [Setup Apache httpd with Shibboleth](#1-setup-apache-httpd-with-shibboleth)
2. [Setup AJP13 Support in Tomcat](#2-setup-ajp13-support-in-tomcat)
3. [Configure Apache httpd to Route Requests](#3-configure-apache-httpd-to-route-requests)
4. [Configure Shibboleth SP](#4-configure-shibboleth-sp)
5. [Generate SP Certificates](#5-generate-sp-certificates)
6. [Start Services](#6-start-services)
7. [Testing](#7-testing)
8. [Moving to Production](#8-moving-to-production)

---

## 1. Setup Apache httpd with Shibboleth

### Install Apache httpd

```bash
brew install httpd
```

### Install Shibboleth SP

```bash
brew install shibboleth-sp
```

### Optional: Install Grails

```bash
brew install grails
```

---

## 2. Setup AJP13 Support in Tomcat

Tomcat has an AJP 1.3 connector enabled by default.

### Raise Maximum AJP Packet Size

You must raise the maximum AJP packet size to 65KB on both Apache httpd and your servlet container configuration.

Navigate to your Tomcat directory and edit `conf/server.xml`. Add `packetSize="65536"` to the `<Connector>` element:

```xml
<Connector protocol="AJP/1.3"
           address="::1"
           port="8009"
           redirectPort="8443"
           packetSize="65536"
           secretRequired="false" />
```

---

## 3. Configure Apache httpd to Route Requests

### Edit httpd.conf

Location: `/opt/homebrew/etc/httpd/httpd.conf`

### Uncomment Required Modules

```apache
LoadModule proxy_module lib/httpd/modules/mod_proxy.so
LoadModule proxy_ajp_module lib/httpd/modules/mod_proxy_ajp.so
```

### Add Proxy Configuration

```apache
ProxyPass /my-application ajp://localhost:8009/my-application
ProxyPassReverse /my-application ajp://localhost:8009/my-application
```

### Edit ServerName

Uncomment and change:

```apache
ServerName localhost:8080
```

### Verify Configuration Syntax

```bash
apachectl configtest
```

### Add Shibboleth Protection

Add to `httpd.conf` (replace `/my-application` with your Tomcat app path):

```apache
<Location /my-application>
    AuthType shibboleth
    ShibRequestSetting requireSession 1
    require valid-user
</Location>
```

---

## 4. Configure Shibboleth SP

### Edit shibboleth2.xml

Location: `/opt/homebrew/etc/shibboleth/shibboleth2.xml`

### Add AJP Attribute Prefix

Add `attributePrefix="AJP_"` to the `<ApplicationDefaults>` element:

```xml
<ApplicationDefaults entityID="https://localhost/my-application/shibboleth-sp"
    REMOTE_USER="eppn uid mail"
    attributePrefix="AJP_">
```

### Add USC Test IdP Metadata

Add inside the `<ApplicationDefaults>` element:

```xml
<MetadataProvider type="XML"
    url="https://shibboleth-test.usc.edu/USC-metadata.xml"
    backingFilePath="USC-metadata.xml"
    reloadInterval="7200"/>
```

### Set SSO Entity ID for USC Test IdP

```xml
<SSO entityID="https://shibboleth-test.usc.edu/shibboleth-idp">
    SAML2
</SSO>
```

### Complete shibboleth2.xml Example

```xml
<SPConfig xmlns="urn:mace:shibboleth:3.0:native:sp:config"
    clockSkew="180">

    <RequestMapper type="Native">
        <RequestMap>
            <Host name="localhost" port="8081" scheme="http">
                <Path name="my-application" authType="shibboleth" requireSession="false"/>
            </Host>
        </RequestMap>
    </RequestMapper>

    <ApplicationDefaults entityID="https://localhost/my-application/shibboleth-sp"
        REMOTE_USER="eppn uid mail"
        attributePrefix="AJP_"
        cipherSuites="DEFAULT:!EXP:!LOW:!aNULL:!eNULL:!DES:!IDEA:!SEED:!RC4:!3DES:!kRSA:!SSLv2:!SSLv3:!TLSv1:!TLSv1.1">

        <Sessions lifetime="28800" timeout="3600" 
            relayState="ss:mem" 
            checkAddress="false" 
            handlerSSL="false"
            handlerURL="/Shibboleth.sso"
            cookieProps="http">

            <!-- USC TEST Identity Provider -->
            <SSO entityID="https://shibboleth-test.usc.edu/shibboleth-idp">
                SAML2
            </SSO>

            <Logout>SAML2 Local</Logout>

            <Handler type="MetadataGenerator" Location="/Metadata" signing="false"/>
            <Handler type="Status" Location="/Status" acl="127.0.0.1 ::1"/>
            <Handler type="Session" Location="/Session" showAttributeValues="true"/>
            <Handler type="DiscoveryFeed" Location="/DiscoFeed"/>
        </Sessions>

        <Errors supportContact="your-email@usc.edu"
            helpLocation="/about.html"
            styleSheet="/shibboleth-sp/main.css"/>

        <!-- USC Test Metadata -->
        <MetadataProvider type="XML" 
            url="https://shibboleth-test.usc.edu/USC-metadata.xml"
            backingFilePath="USC-metadata.xml"
            reloadInterval="7200"/>

        <AttributeExtractor type="XML" validate="true" 
            reloadChanges="false" path="attribute-map.xml"/>
        <AttributeFilter type="XML" validate="true" path="attribute-policy.xml"/>
        
        <CredentialResolver type="File" 
            key="sp-key.pem" 
            certificate="sp-cert.pem"/>

    </ApplicationDefaults>

    <SecurityPolicyProvider type="XML" validate="true" path="security-policy.xml"/>
    <ProtocolProvider type="XML" validate="true" reloadChanges="false" path="protocols.xml"/>

</SPConfig>
```

---

## 5. Generate SP Certificates

```bash
cd /opt/homebrew/etc/shibboleth

sudo openssl req -new -x509 -nodes \
    -newkey rsa:2048 \
    -keyout sp-key.pem \
    -out sp-cert.pem \
    -days 3650 \
    -subj "/CN=localhost"

sudo chmod 600 sp-key.pem
sudo chmod 644 sp-cert.pem
```

---

## 6. Start Services

```bash
# Start Shibboleth SP
brew services restart shibboleth-sp

# Start Apache
brew services restart httpd
```

---

## 7. Testing

### Check Shibboleth Status

```bash
curl http://localhost:8081/Shibboleth.sso/Status
```

### View SP Metadata

```bash
curl http://localhost:8081/Shibboleth.sso/Metadata
```

### View Session (After Login)

```
http://localhost:8081/Shibboleth.sso/Session
```

### Test Attributes from USC Test IdP

The Test IdP returns sample data for student "Tommy Trojan":

| Attribute | Sample Value |
|-----------|--------------|
| eppn | ttrojan@usc.edu |
| affiliation | student@usc.edu |

---

## 8. Moving to Production

### Request Attribute Access

For production with live data, submit an Attribute Access Request ticket:

https://itsusc.service-now.com/usc_its_support?id=sc_cat_item&sys_id=3a7494bbdb4a55103a52215fd3961976

Once the AAR process is complete, open a ticket to get your app configured into the USC IDP.

### Update SSO Entity ID for Production

Change from Test IdP:

```xml
<SSO entityID="https://shibboleth-test.usc.edu/shibboleth-idp">
    SAML2
</SSO>
```

To Production IdP:

```xml
<SSO entityID="https://shibboleth.usc.edu/shibboleth-idp">
    SAML2
</SSO>
```

---

## References

- Shibboleth Native SP Java Install: https://shibboleth.atlassian.net/wiki/spaces/SHIB2/pages/2577072431/NativeSPJavaInstall
- USC Test IdP Metadata: https://shibboleth-test.usc.edu/USC-metadata.xml
- USC Test IdP Entity ID: https://shibboleth-test.usc.edu/shibboleth-idp
- USC ITS Attribute Access Request: https://itsusc.service-now.com/usc_its_support?id=sc_cat_item&sys_id=3a7494bbdb4a55103a52215fd3961976
