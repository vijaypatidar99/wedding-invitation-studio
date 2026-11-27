import { hydrateRoot } from 'react-dom/client';
import { InvitationPage } from '../templates/InvitationPage';
import type { Invitation } from '../shared/model';
import '../templates/invitation.css';
const data=document.getElementById('guest-data');
if(data){
  const boot=JSON.parse(data.textContent!) as {invitation:Invitation};
  hydrateRoot(document.getElementById('guest-root')!,<InvitationPage invitation={boot.invitation}/>);
}
