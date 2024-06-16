export type DATA_ITEMS = "AD_COPY" | "VIDEO" | "IMAGE";
export type SERVICES = "WEB_SCRAPING_SERVICE" | "EDITOR_SERVICE"
export type INDUSTRIES = "MARKETING" | "SOFTWARE_DEVELOPMENT" | "HEALTH"
export type MARKET_SHARE = "<10%"|"10%-20%" | "20%-30%" | "30%-40%" | "40%-50%" | ">50%"

// TODO: create a mechanism mapping the EXAMPLE_PROMPT to EXAMPLE_ANSWER as key value pair

export const EXAMPLE_PROMPT = [
  `DATA: \n"<Section id="hero"><h1>Seamless user experinces and increased satisfactions</h1>. <p>Get your sales throught the roof by using xyz.com</p> <img src="xyz.com/public/img/hero.png" /></section>.<section id="about"> <h2>We help you increase you revenue by doing ...</h2><video src="xyz.com/public/vid/about.mp4" /></section>\n\n-----------\nExpected JSON format:
        {
            adCopy: {
                heroSection: {type: string},
                aboutSection: {type: string},
                someOtheSection: {type: string},
                footerSection: {type: string}
            },
            img: {
                heroSection: {type: string},
                aboutSection: {type: string},
                someOtheSection: {type: string}
            },
            video: {
                heroSection: {type: string}
                aboutSection: {type: string},
                someOtheSection: {type: string},
            }
        }`,
];

export const EXAMPLE_ANSWER = [
  `{
        adCopy: {
            heroSection: "Seamless user experinces and increased 
                        satisfactions. Get your sales throught the
                         roof by using xyz.com.",
                         aboutSection: "We help you increase you revenue by doing ...",
            aboutSection: "",
            someOtherSection: "",
        },
        img: {
            heroSection: "xyz.com/public/img/hero.png",
            aboutSection: "",
            someOtherSection: "",
            },
        vid: {
            heroSection: "",
            aboutSection: "xyz.com/public/vid/about.mp4",
            someOtherSection: "",
        }
    }`,
];

export const PROMPT = "precisely crafted propmt using prompt engineering";
