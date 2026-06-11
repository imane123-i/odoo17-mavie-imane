/** @odoo-module **/

import { Chrome } from "@point_of_sale/app/pos_app";
import { patch } from "@web/core/utils/patch";
import { OpeningBriefingPopup } from "./opening_briefing_popup";
import { ClosePosPopup } from "@point_of_sale/app/navbar/closing_popup/closing_popup";
import { useService } from "@web/core/utils/hooks";
import { onMounted } from "@odoo/owl";

// Patch 1 : formulaire ouverture au démarrage
patch(Chrome.prototype, {
    setup() {
        super.setup(...arguments);
        const popup = useService("popup");
        onMounted(() => {
            const session = this.pos.pos_session || this.pos.session;
            if (session && !session.opening_checklist_done && !window._openingPopupShown) {
                window._openingPopupShown = true;
                popup.add(OpeningBriefingPopup, {
                    title: "Checklist Ouverture",
                    mode: "opening",
                });
            }
        });
    }
});

// Patch 2 : intercepter le bouton Close Session
patch(ClosePosPopup.prototype, {
    async confirm() {
        console.log("✅ ClosePosPopup.confirm intercepté");
        const popup = this.env.services.popup;
        const { confirmed } = await popup.add(OpeningBriefingPopup, {
            title: "Checklist Fermeture",
            mode: "closing",
        });
        if (confirmed) {
            return await super.confirm(...arguments);
        }
    }
});