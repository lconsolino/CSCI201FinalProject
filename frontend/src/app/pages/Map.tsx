import { Stack, Group, Text, Center, Image } from "@mantine/core";
import { useState, useEffect } from "react";
import type { User } from "../../types/User";
import type { MapItem } from "../../types/MapItem";
import { APIProvider, Map, AdvancedMarker } from "@vis.gl/react-google-maps";
import GetAllLocations from "../../api/map-service";
import pin from "../../assets/pin.png";
import "../index.css"

interface NameAndRating {
    name: string,
    rating: number,
    onImage: boolean
}

interface MapIdk {
    mapItem: MapItem
}

const HoverBox:React.FC<NameAndRating> = ({name, rating}) => {

    const ratingToStars = (rating: number) => {
        // 4.5, 4 filled, 5-4 = 1 empty,
        // potentially %
        // rating -> [0, 10] floor to the nearest .5 rating 
        // 4 -> every collection of 4 / 2 == 2 star, 4 % 2 == 0, 0 half stars
        // 5 -> 5 / 2 == 2 stars, 5 % 2 == 1, 1 half star 2 stars + half star
        // 4.5 * 2 = 9 half stars
        // 4.67
        // const hello: number = Math.floor(rating * 2);
        //9/2 = trun(4.5) = 4 + 1 + (5-4) = 1
        // successfully onelined :D
        return "★".repeat(Math.trunc(Math.floor(rating * 2) / 2)) + '\u2be8'.repeat(Math.floor(rating * 2) % 2) + "☆".repeat(5-(Math.trunc(Math.floor(rating * 2)/2) + (Math.floor(rating * 2) % 2)));
    }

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


const Pin:React.FC<NameAndRating> = ({name, rating, onImage}) =>
{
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

    const marker = <AdvancedMarker 
        position={{
            lat: mapItem.latitude,
            lng: mapItem.longitude
        }}
        onMouseEnter={() => {
            console.log("entering ", mapItem.location_id); setOnImage(true)}
        }
        onMouseLeave={() => {
            console.log("leaving ", mapItem.location_id);
            setOnImage(false)}
        }
    >
        <Pin name={mapItem.name} rating={mapItem.overall_rating} onImage={onImage}/>
    </AdvancedMarker>

    return marker;
}

const MapPage = () => {
    // temp variables as placeholders, these should be part of the user object
    const [studySpots, setStudySpots] = useState(0);
    const [username, setUsername] = useState("Placeholder");
    const [user, setUser] = useState(null);
    const [maps, setMaps] = useState<any[]>([]);

    // useEffect(() => {
    //     // make call to backend given userid
    //     const userID = localStorage.getItem("userid");
    //     // const user: User | null = 
    //     // we'd call setUsername and setStudyspots here
    // })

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
            <Group>
                <Stack gap="sm" m="lg">
                    <Text fw="bold" size="xl">{username}</Text>
                    <Text mt="-1rem" size="sm" c="gray">{studySpots} study spots rated!</Text>
                </Stack>
            </Group>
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
                    <Map center={lockedCenter} zoom={lockedZoom} mapId="599adc3042aa10953470124b"/>
                    {
                        maps.map((mapItem) => (
                            <MapMarker key={mapItem.location_id} mapItem={mapItem}></MapMarker>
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