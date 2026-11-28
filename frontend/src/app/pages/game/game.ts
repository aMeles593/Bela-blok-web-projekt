
import {
  Component,
  inject,
  OnInit
} from '@angular/core';

import { ActivatedRoute } from '@angular/router';

import { FourPlayer } from './four-player/four-player';
import { TwoPlayer } from './two-player/two-player';
import { ThreePlayer } from './three-player/three-player';


interface GamePlayer {
  id: number | null;
  username: string;
}


@Component({
  selector: 'app-game',
  standalone: true,
  imports: [FourPlayer, TwoPlayer, ThreePlayer],
  templateUrl: './game.html',
  styleUrl: './game.scss'
})
export class Game implements OnInit {

  private route = inject(ActivatedRoute);

  players: GamePlayer[] = [];

  targetScore = 0;


  ngOnInit() {

    this.route.queryParams.subscribe(params => {

      const playersParam = params['players'];

      this.targetScore =
        Number(params['target']) || 0;


      console.log(
        'CILJ IGRE:',
        this.targetScore
      );


      if (!playersParam) {

        console.log(
          'Nema odabranih igrača.'
        );

        return;

      }


      /*
        Parsiramo JSON koji dolazi iz
        komponente Players.

        Registrirani igrač:
        { id: 5, username: 'Ivan' }

        Gost:
        { id: null, username: 'Marko' }
      */

      try {

        const parsedPlayers: unknown =
          JSON.parse(playersParam);


        if (!Array.isArray(parsedPlayers)) {

          console.error(
            'Neispravan format igrača.'
          );

          return;

        }


        const validPlayers =
          parsedPlayers.every(player =>
            player !== null &&
            typeof player === 'object' &&
            'id' in player &&
            'username' in player &&
            (
              player.id === null ||
              (
                typeof player.id === 'number' &&
                Number.isInteger(player.id) &&
                player.id > 0
              )
            ) &&
            typeof player.username === 'string' &&
            player.username.trim().length > 0
          );


        if (!validPlayers) {

          console.error(
            'Podaci o igračima nisu ispravni.'
          );

          return;

        }


        this.players =
          parsedPlayers.map(player => ({
            id: player.id,
            username: player.username.trim()
          }));


        if (
          ![2, 3, 4].includes(this.players.length)
        ) {

          console.error(
            'Broj igrača mora biti 2, 3 ili 4.'
          );

          this.players = [];

          return;

        }


        console.log(
          'IGRAČI:',
          this.players
        );

        console.log(
          'BROJ IGRAČA:',
          this.players.length
        );

      } catch (error) {

        console.error(
          'Greška kod učitavanja igrača:',
          error
        );

      }

    });

  }

}
