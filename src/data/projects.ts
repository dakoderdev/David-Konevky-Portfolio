import cef18 from "../assets/projects/cef-18.png";
import corralonArtesan from "../assets/projects/corralon-artesan.png";
import bingeclub from "../assets/projects/bingeclub.png";
import vuement from "../assets/projects/vuement.png";

const PROJECTS = [
    {
        name: "CEF-18",
        stack: ["Next.js", "Tailwind CSS", "Prisma", "Neon", "Vercel"],
        image: cef18,
        link: "https://cef-18.vercel.app/",
        description: {
            en: `Management system for a Physical Education Center, covering members, fees,
        documents, class enrollment and attendance. Each role gets its own view, from administrators
        to teachers, students and guardians.`,
            es: `Sistema de gestión para un Centro de Educación Física: socios, cuotas,
        documentos, inscripciones y asistencia. Cada rol tiene su propia vista, desde la administración
        hasta docentes, alumnos y tutores.`,
        },
    },
    {
        name: "Corralón Artesan",
        stack: ["Next.js", "Tailwind CSS", "Vercel"],
        image: corralonArtesan,
        link: "https://corralonartesan.com/",
        description: {
            en: `Digital catalog for a hardware & building supplies store, custom-built,
        with almost 200 visits per month. It's designed so customers
        can explore its products quickly and intuitively and arrive with a clear idea of what they're looking for.`,
            es: `Catálogo digital a medida para un corralón de materiales de construcción y ferretería,
        con casi 200 visitas por mes. Está pensado para que los clientes
        exploren los productos de forma rápida e intuitiva y lleguen con una idea clara de lo que buscan.`,
        },
    },
    {
        name: "Bingeclub",
        stack: ["Next.js", "Tailwind CSS", "Neon", "Drizzle", "Vercel"],
        image: bingeclub,
        link: "https://thebingeclub.vercel.app/",
        description: {
            en: `Platform for tracking, rating and reviewing TV shows. You can tick off episodes, rate shows and seasons, save and like them, and keep a diary of reviews on your profile. It has user accounts, runs on a Neon Postgres database and gets its show data from TMDB.`,
            es: `Plataforma para seguir, puntuar y reseñar series. Permite marcar episodios vistos, puntuar series y temporadas, guardarlas y darles me gusta, y llevar un diario de reseñas en tu perfil. Tiene cuentas de usuario, usa una base de datos Postgres en Neon y obtiene los datos de las series de TMDB.`,
        },
    },
    {
        name: "Vuement",
        stack: ["Next.js", "Tailwind CSS", "Shopify", "Lenis", "WebGL", "Vercel"],
        image: vuement,
        link: "https://vuement.vercel.app/",
        description: {
            en: `Shopify storefront for a fictional Swiss deluxe lighting brand, with products, cart and checkout powered by Shopify. Hand-written WebGL scenes.`,
            es: `Tienda de demostración para una marca suiza de iluminación ficticia, con productos, carrito y checkout gestionados por Shopify, y escenas WebGL escritas a mano, como el vidrio acanalado de la portada.`,
        },
    },
    /*{
        name: "Ticketz",
        stack: ["JavaScript", "CSS", "HTML"],
        image: "/projects/ticketz.png",
        link: "https://ticketzok.netlify.app/",
        description: `Page for`,
    }*/
]

export default PROJECTS;