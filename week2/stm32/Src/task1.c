#include <stdint.h>
#include "stm32f4xx.h"

int task3(void) {
	//turn on hse
	RCC->CR |= (1U<<16);

	while(!(RCC->CR & (1U<<17))); //WAIT UNTIL BIT IS ON (INFORMATION LAMP)


	//set choose source 0-hsi,1-hse
	RCC->PLLCFGR |= (1U << 22);

	//turn on ppl
	RCC->CR |= (1U<<24);



//	//turn sysclk to hse
//	RCC->CFGR &= ~(3U<<0);
//	RCC->CFGR |= (1U<<0); //01 - hse


	// turun sysclck  to ppl
	RCC->CFGR &= ~(3U<<0);
	RCC->CFGR |= (2U<<0); //10 - ppl




}
