
import {
  Component,
  inject,
  OnInit
} from '@angular/core';

import {
  FormsModule
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  AuthService
} from '../../services/auth';


interface User {
  id: number;
  username: string;
}


type PlayerMode = 'registered' | 'guest';


interface PlayerSlot {
  id: number;
  mode: PlayerMode;
  search: string;
  selectedId: number | null;
  guestName: string;
}


@Component({
  selector: 'app-players',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './players.html',
  styleUrl: './players.scss'
})
export class Players implements OnInit {

  private route = inject(ActivatedRoute);

  private router = inject(Router);

  private authService = inject(AuthService);


  playerCount = 0;

  targetScore = 0;

  users: User[] = [];

  players: PlayerSlot[] = [];


  ngOnInit() {

    this.route.queryParams.subscribe(params => {

      this.playerCount =
        Number(params['count']) || 0;

      this.targetScore =
        Number(params['target']) || 0;


      console.log(
        'BROJ IGRAČA:',
        this.playerCount
      );

      console.log(
        'CILJ IGRE:',
        this.targetScore
      );


      this.players =
        Array.from(
          { length: this.playerCount },
          (_, index) => ({

            id: index,

            mode: 'registered' as PlayerMode,

            search: '',

            selectedId: null,

            guestName: ''

          })
        );


      this.loadUsers();

    });

  }


  /*
    Dohvaćanje registriranih korisnika.
  */

  loadUsers() {

    this.authService
      .getUsers()
      .subscribe({

        next: (users) => {

          this.users =
            users.map((user: any) => ({

              id: Number(user.id),

              username: user.username

            }));


          console.log(
            'KORISNICI:',
            this.users
          );

        },


        error: (error) => {

          console.error(
            'Greška kod dohvaćanja korisnika:',
            error
          );

          /*
            Ako dohvaćanje korisnika ne uspije,
            igrači i dalje mogu igrati kao gosti.
          */

          this.users = [];

        }

      });

  }


  /*
    Promjena načina unosa igrača.
  */

  setPlayerMode(
    playerId: number,
    mode: PlayerMode
  ) {

    const player =
      this.players.find(
        p => p.id === playerId
      );


    if (!player) {
      return;
    }


    player.mode = mode;

    player.search = '';

    player.selectedId = null;

    player.guestName = '';

  }


  /*
    Unos/pretraga registriranog korisnika.
  */

  onSearchInput(
    playerId: number,
    event: Event
  ) {

    const input =
      event.target as HTMLInputElement;


    const player =
      this.players.find(
        p => p.id === playerId
      );


    if (!player) {
      return;
    }


    player.search = input.value;


    if (player.selectedId !== null) {

      const selectedUser =
        this.users.find(
          user =>
            user.id === player.selectedId
        );


      if (
        !selectedUser ||
        selectedUser.username !== player.search
      ) {

        player.selectedId = null;

      }

    }

  }


  /*
    Dohvaćanje dostupnih registriranih korisnika.
  */

  getAvailableUsers(
    playerId: number
  ): User[] {

    const player =
      this.players.find(
        p => p.id === playerId
      );


    if (!player) {
      return [];
    }


    const search =
      player.search
        .toLowerCase()
        .trim();


    if (!search) {
      return [];
    }


    const selectedIds =
      this.players
        .filter(
          p =>
            p.id !== playerId &&
            p.selectedId !== null
        )
        .map(
          p => p.selectedId
        );


    return this.users
      .filter(user =>
        user.username
          .toLowerCase()
          .includes(search)
      )
      .filter(user =>
        !selectedIds.includes(user.id)
      )
      .slice(0, 8);

  }


  /*
    Odabir registriranog igrača.
  */

  selectPlayer(
    playerId: number,
    user: User
  ) {

    const player =
      this.players.find(
        p => p.id === playerId
      );


    if (!player) {
      return;
    }


    const alreadySelected =
      this.players.some(
        p =>
          p.id !== playerId &&
          p.selectedId === user.id
      );


    if (alreadySelected) {
      return;
    }


    player.mode = 'registered';

    player.selectedId = user.id;

    player.search = user.username;

    player.guestName = '';


    console.log(
      'ODABRAN REGISTRIRANI IGRAČ:',
      playerId,
      user.username
    );

  }


  /*
    Dohvaćanje imena igrača.
  */

  getPlayerName(
    player: PlayerSlot
  ): string {

    if (player.mode === 'guest') {
      return player.guestName.trim();
    }


    const user =
      this.users.find(
        u => u.id === player.selectedId
      );


    return user?.username ?? '';

  }


  /*
    Provjera je li igrač odabran.
  */

  isPlayerReady(
    player: PlayerSlot
  ): boolean {

    if (player.mode === 'guest') {

      return player.guestName.trim().length > 0;

    }


    return player.selectedId !== null;

  }


  /*
    Uklanjanje igrača.
  */

  removePlayer(
    playerId: number
  ) {

    const player =
      this.players.find(
        p => p.id === playerId
      );


    if (!player) {
      return;
    }


    player.mode = 'registered';

    player.selectedId = null;

    player.search = '';

    player.guestName = '';

  }


  /*
    Pokretanje igre.
  */

  startGame() {

    /*
      Provjera jesu li svi igrači odabrani.
    */

    const allSelected =
      this.players.every(
        player => this.isPlayerReady(player)
      );


    if (!allSelected) {

      alert(
        'Odaberite registriranog igrača ili unesite ime svakog gosta.'
      );

      return;

    }


    /*
      Provjera cilja igre.
    */

    if (
      this.targetScore !== 501 &&
      this.targetScore !== 701 &&
      this.targetScore !== 1001
    ) {

      alert(
        'Nije odabran ispravan cilj igre.'
      );

      return;

    }


    /*
      Provjera jedinstvenosti imena.
      Imena se uspoređuju bez obzira na velika
      i mala slova.
    */

    const playerNames =
      this.players.map(
        player =>
          this.getPlayerName(player)
            .toLowerCase()
            .trim()
      );


    const uniqueNames =
      new Set(playerNames);


    if (uniqueNames.size !== playerNames.length) {

      alert(
        'Svaki igrač mora imati različito ime. Provjerite odabrane igrače.'
      );

      return;

    }


    /*
      Pripremamo podatke za Game komponentu.

      Registrirani igrač:
      { id: 5, username: 'Ivan' }

      Gost:
      { id: null, username: 'Marko' }
    */

    const selectedPlayers =
      this.players.map(player => {

        if (player.mode === 'guest') {

          return {

            id: null,

            username: player.guestName.trim()

          };

        }


        const user =
          this.users.find(
            u => u.id === player.selectedId
          );


        return {

          id: player.selectedId,

          username: user?.username ?? ''

        };

      });


    console.log(
      'ODABRANI IGRAČI:',
      selectedPlayers
    );


    console.log(
      'CILJ IGRE:',
      this.targetScore
    );


    /*
      Podatke šaljemo kao JSON.
      Tako možemo prenijeti i registrirane
      igrače i goste.
    */

    this.router.navigate(
      ['/game'],
      {
        queryParams: {

          players:
            JSON.stringify(selectedPlayers),

          target:
            this.targetScore

        }
      }
    );

  }

}
