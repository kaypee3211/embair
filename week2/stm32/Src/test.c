#include <stdint.h>
#include "stm32f4xx.h"


int main(void) {

	RCC->CR |= (1U<<0); //TURN ON HSI
	while(!(RCC->CR & (1U << 1)));

	//RESET PINS
	RCC->CFGR &= ~(1U<<0);
	RCC->CFGR &= ~(1U<<1);

	//HSI WILL RUN PROCESSOR
	RCC->CFGR |= (0U<<0);
	RCC->CFGR |= (0U<<1);


	//DIVIDERS

	//AHB - 2 TIMES SLOWER
	RCC->CFGR |= (1U<<7);

	//APB1 - 4TIMES SLOWER
	RCC->CFGR |= (1U<<10);
	RCC->CFGR |= (1U<<12);

	GPIOB->AHB1ENR |= (1U<<1);

	GPIOB->MODER  &= ~(1U<<0);
	GPIOB->MODER  &= ~(1U<<1);
	GPIOB->MODER |= (1U<<0); //SET PIN 0 TO OUTPUT

	GPIOB->OSPEEDR |= (1U<<1); //10 SPEED

	GPIOB->BSRR=(1U<<0); //TURN ON PIN 0

	RCC->APB1ENR |= (3U<<14); //TURN ON SPI2,SPI3
	RCC->APB2ENR |= (1U<<12); //TURN ON SPI1

	while(1) {

	};


}
