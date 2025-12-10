import { Stack, Group, Text, Center, Image, Button } from "@mantine/core";
import { useState, useEffect } from "react";
import type { User } from "../../types/User";
import type { MapItem } from "../../types/MapItem";
import { APIProvider, Map, AdvancedMarker } from "@vis.gl/react-google-maps";
import GetAllLocations from "../../api/map-service";
import pin from "../../assets/pin.png";
import "../index.css"
import { useNavigate } from "@tanstack/react-router";
import { GetUser, loginWithSSO } from "../../api/login-service";
import axios from "axios";
export { Pin, HoverBox, MapMarker };
import Navbar from "../../components/Navbar"

interface NameAndRating {
    name: string,
    rating: number,
    onImage: boolean
}

interface MapIdk {
    mapItem: MapItem
}

const HoverBox:React.FC<NameAndRating> = ({name, rating}) => {
    const ratingToStars = (rating: number) => ( "★".repeat(Math.trunc(Math.floor(rating *  2) / 2)) + '\u2be8'.repeat(Math.floor(rating * 2) % 2) + "☆".repeat(5-(Math.trunc(Math.floor(rating * 2)/2) + (Math.floor(rating * 2) % 2)))
    )
    return (
        <>
            <Stack bg="#990000" c="white" p="5px" bdrs="1rem" bd="0.2rem gold solid">
                <Text fw="bold">{name}</Text>
                <Center>
                    <Text mt="-18px" style={{ fontFamily: 'Idk, Symbola, sans-serif' }}>{ratingToStars(rating)}</Text>
                </Center>
            </Stack>
        </>
    );
}

const Pin:React.FC<NameAndRating> = ({name, rating, onImage}) => {
    return (
        <div style={{ position: "relative" }}>
            <div style={{ display: !onImage ? "block" : "none" }}>
                <Image src={pin} alt="test" style={{ width: 40 }} />
            </div>
            <div style={{ display: onImage ? "block" : "none" }}>
                <HoverBox name={name} rating={rating} onImage={onImage} />
            </div>
        </div>
    );
}

const MapMarker:React.FC<MapIdk> = ({mapItem}) => {
    const [onImage, setOnImage] = useState(false);
    const navigate = useNavigate();
    const marker = <AdvancedMarker 
        position={{
            lat: mapItem.Latitude,
            lng: mapItem.Longitude
        }}
        onMouseEnter={() => {
            console.log("entering ", mapItem.LocationId); setOnImage(true)}
        }
        onMouseLeave={() => {
            console.log("leaving ", mapItem.LocationId);
            setOnImage(false)}
        }
        onClick={() => {
            navigate({
                to: "/locations",
                search: { id: mapItem.LocationId }
            })
            console.log("clicked : ", mapItem.LocationId);
        }}
    >
        <Pin name={mapItem.Name} rating={mapItem.Rating} onImage={onImage}/>
    </AdvancedMarker>
    return marker;
}

const MapPage = () => {
    const [user, setUser] = useState<User | null>(null);
    const [maps, setMaps] = useState<any[]>([]);

    // SSO callback handler
    useEffect(() => {
        const handleSSOCallback = async () => {
            const params = new URLSearchParams(window.location.search);
            const sso = params.get('sso');

            if (sso === '1') {
                window.history.replaceState({}, '', '/map');

                try {
                    // Get email from Shibboleth via protected endpoint
                    const emailRes = await axios.get('/api/sso-user');
                    const email = emailRes.data.email;

                    if (email) {
                        const response = await loginWithSSO(email);
                        if (response.login_success) {
                            localStorage.setItem("user_id", response.user_id!.toString());
                            localStorage.setItem("isLoggedIn", "true");
                            const userData = await GetUser(response.user_id!);
                            setUser(userData);
                        }
                    }
                } catch (err) {
                    console.error('SSO error:', err);
                }
            }
        };

        handleSSOCallback();
    }, []);

    useEffect(() => {
        const loadUser = async () => {
            const userID = localStorage.getItem("user_id");
            const user: User | null = await GetUser(Number(userID));
            setUser(user);
        }
        loadUser();
    }, [])

    useEffect(() => {
        const loadMap = async () => {
            const data = await GetAllLocations();
            console.log(data);
            setMaps(data);
        }
        loadMap();
    }, [])

    const lockedCenter = {lat: 34.022, lng: -118.286};
    const lockedZoom = 16;

    return (
        <>
            <Stack gap="sm">
                <Navbar user={user}></Navbar>
                <Center>
                    <APIProvider apiKey="AIzaSyCL_6epWdJCId8ZiO3t4Oz9EssJLKqBInc">
                        <div style={{
                            height:"80vh", 
                            width:"100%", 
                            margin: "1rem", 
                            borderRadius: "15px", 
                            border: "1px solid transparent", 
                            overflow: "hidden", 
                            background: "linear-gradient(white, white) padding-box, linear-gradient(to right, red, yellow),border-box"
                        }}>
                            <Map 
                                defaultCenter={lockedCenter} 
                                defaultZoom={lockedZoom} 
                                mapId="599adc3042aa10953470124b"
                                gestureHandling="greedy"
                                disableDefaultUI={false}
                            />
                            {
                                maps.map((mapItem) => (
                                    <MapMarker key={mapItem.LocationId} mapItem={mapItem}></MapMarker>
                                ))
                            }
                        </div>
                    </APIProvider>
                </Center>
            </Stack>
        </>
    )
}

export default MapPage;
