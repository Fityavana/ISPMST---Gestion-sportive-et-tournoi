import { AfterViewInit, Component, ElementRef, OnDestroy } from '@angular/core';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-acceuil',
  templateUrl: './acceuil.component.html',
  styleUrls: ['./acceuil.component.scss']
})
export class AcceuilComponent implements AfterViewInit, OnDestroy {
  private entranceAnimation?: { pause: () => void };
  private ballAnimation?: { pause: () => void };
  private destroyed = false;

  constructor(private host: ElementRef<HTMLElement>, public authService: AuthService) {}

  ngAfterViewInit(): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    import('animejs').then((animeModule) => {
      if (this.destroyed) {
        return;
      }

      const anime = animeModule.default;
      const root = this.host.nativeElement;
      const entranceAnimation = anime.timeline({
        easing: 'easeOutCubic',
        duration: 650
      });
      this.entranceAnimation = entranceAnimation;

      entranceAnimation
        .add({
          targets: root.querySelector('.home-hero__eyebrow'),
          opacity: [0, 1],
          translateY: [12, 0],
          duration: 400
        })
        .add({
          targets: root.querySelector('.home-hero h1'),
          opacity: [0, 1],
          translateY: [22, 0],
          duration: 650
        }, '-=180')
        .add({
          targets: root.querySelectorAll('.home-hero__copy, .home-hero__actions, .home-hero__proof'),
          opacity: [0, 1],
          translateY: [14, 0],
          delay: anime.stagger(90),
          duration: 500
        }, '-=300')
        .add({
          targets: root.querySelector('.home-hero__visual'),
          opacity: [0, 1],
          scale: [.94, 1],
          duration: 800
        }, '-=700');

      this.ballAnimation = anime({
        targets: root.querySelector('.home-hero__ball'),
        translateY: [-7, 7],
        rotate: ['-8deg', '8deg'],
        direction: 'alternate',
        duration: 1800,
        easing: 'easeInOutSine',
        loop: true
      });
    }).catch((error: unknown) => {
      console.error('Unable to load home page animations.', error);
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.entranceAnimation?.pause();
    this.ballAnimation?.pause();
  }
}
